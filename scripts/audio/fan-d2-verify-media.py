"""Extract and measure the actual D2 review MP4, with checked SHA and frame numbers."""
import hashlib
import json
import re
import subprocess
import sys
import wave
from collections import defaultdict
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

video = Path(sys.argv[1])
root = Path('out/d2-v2/review')
audio = Path('out/d2-v2/audio')
sidecar = Path(str(video) + '.provenance.json')
matrix = json.loads((root / 'matrix.json').read_text())
sync = json.loads((audio / 'sync-plan.json').read_text())
def stream_sha(path):
    with path.open('rb') as handle:
        return hashlib.file_digest(handle, 'sha256').hexdigest()
ffmpeg = ['ffmpeg', '-nostdin', '-hide_banner', '-nostats']

def run(args, log=None):
    process = subprocess.run(args, capture_output=True, check=False)
    if log is not None:
        log.write_bytes(process.stderr)
    if process.returncode:
        raise RuntimeError(process.stderr.decode(errors='replace')[-1600:])
    return process.stdout

def meter(log):
    text = log.read_text()
    return {
        'I': float(re.findall(r'Integrated loudness:\s+I:\s+(-?[\d.]+)', text)[-1]),
        'LRA': float(re.findall(r'Loudness range:\s+LRA:\s+([\d.]+)', text)[-1]),
        'truePeak': float(re.findall(r'True peak:\s+Peak:\s+(-?[\d.]+)', text)[-1]),
    }

probe = json.loads(run(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',str(video)]))
(root / 'ffprobe.json').write_text(json.dumps(probe,indent=2))
v, a = probe['streams']
frames = matrix['durationInFrames']
assert (v['codec_name'],v['width'],v['height'],v['r_frame_rate'],v['avg_frame_rate'],int(v['nb_read_frames'])) == ('h264',1280,720,'30/1','30/1',frames)
assert a['codec_name'] == 'aac' and a['sample_rate'] == '48000'
assert float(v['start_time']) == float(a['start_time']) == 0
assert abs(float(v['duration'])-frames/30) < .001
assert abs(float(a['duration'])-frames/30) <= .045
record = json.loads(sidecar.read_text())
assert record['inputs']['job']['artifactRole'] == 'diagnostic'
assert record['inputs']['job']['publicationAuthorized'] is False
media_hash = stream_sha(video)
assert media_hash == record['outputSha256']
run(ffmpeg + ['-v','error','-xerror','-i',str(video),'-f','null','-'],root/'decode.log')
run(ffmpeg + ['-v','info','-i',str(video),'-map','0:v:0','-an','-vf','blackframe=amount=98:threshold=12','-f','null','-'],root/'blackframe.log')
run(ffmpeg + ['-i',str(video),'-map','0:a:0','-af','ebur128=peak=true','-f','null','-'],root/'final-ebur128.log')
report = {'videoSha256':media_hash,'fullDecode':'exit 0','program':meter(root/'final-ebur128.log'),'passages':{},'pauses':[]}
assert report['program']['truePeak'] <= -2

pcm = np.frombuffer(run(ffmpeg+['-v','error','-i',str(video),'-map','0:a:0','-ar','24000','-ac','1','-f','f32le','-']),dtype='<f4')
clips = sync['audio'][:]
for x in sync['s04']['clips']:
    clips.append(dict(id=x['id'],src=x['src'],trim=0,start=x['startFrame']+sync['s04Start'],
                      end=x['endFrame']+sync['s04Start'],gainDb=-3))
grouped = defaultdict(list)
for clip in clips:
    grouped[clip['id']].append(clip)
clips.sort(key=lambda c:c['start'])
sample_rate = 24000

def compare_source(clip):
    # Compare a one-second strong-signal window, independent of subtitle and
    # timing calculation. Search +/- 40 ms around the planned source interval.
    with wave.open(str(Path('public')/clip['src'])) as wav:
        wav.setpos(800*clip['trim'])
        wanted = np.frombuffer(wav.readframes(800*(clip['end']-clip['start'])),dtype='<i2').astype('float32')/32768
    n=min(sample_rate,len(wanted))
    centers=range(0,max(1,len(wanted)-n+1),max(1,n//2))
    peak_start=max(centers,key=lambda seq: float(np.dot(wanted[seq:seq+n],wanted[seq:seq+n])))
    signal=wanted[peak_start:peak_start+n]
    position=clip['start']*800+peak_start
    earliest=max(0,position-960)
    latest=min(len(pcm)-len(signal),position+960)
    sampled=pcm[earliest:latest+len(signal)]
    correlation=np.correlate(sampled,signal,mode='valid')
    accumulated=np.concatenate([[0],np.cumsum(sampled**2,dtype='float64')])
    energy=accumulated[len(signal):]-accumulated[:-len(signal)]
    coeff=correlation/np.sqrt(np.maximum(energy,1e-10)*np.dot(signal,signal))
    index=int(np.argmax(coeff))
    measured_gain=20*np.log10(np.linalg.norm(sampled[index:index+len(signal)])/np.linalg.norm(signal))
    return {'rho':round(float(coeff[index]),5),'delaySamples':earliest+index-position,
            'monoGainDb':round(float(measured_gain),2),'clipStartFrame':clip['start']}

for id, segments in grouped.items():
    graph = ';'.join(
        f"[0:a]atrim=start_sample={1600*c['start']}:end_sample={1600*c['end']},asetpts=PTS-STARTPTS[a{i}]"
        for i,c in enumerate(segments))
    graph += ';'+''.join(f'[a{i}]' for i in range(len(segments)))+f'concat=n={len(segments)}:v=0:a=1,ebur128=peak=true[audit]'
    log=root/f'aac-{id}.log'
    run(ffmpeg+['-i',str(video),'-filter_complex',graph,'-map','[audit]','-f','null','-'],log)
    correlations=[compare_source(c) for c in segments]
    assert all(c['rho']>=.90 for c in correlations), (id,correlations)
    report['passages'][id]={**meter(log),'correlations':correlations}

pauses = [(f"{b['id']} Q",b['pauseStart'],b['pauseStart']+b['pause']) for b in sync['beats'] if b['pause']]
pauses.extend((s['id'],s['start'],s['end']) for s in sync['sections'] if s['id'] in ['GAP','CHAPTER'])
s04pause=sync['s04']['pause']
pauses.append(('S04 Denken',sync['s04Start']+s04pause['startFrame'],sync['s04Start']+s04pause['endFrame']))
for label,start,end in pauses:
    # Inside the interval, avoid the AAC edge filter's transient.
    fragment=pcm[start*800+2400:end*800-2400]
    peak=float(np.max(np.abs(fragment)))
    report['pauses'].append({'id':label,'start':start,'end':end,'peakDbfs':round(20*np.log10(peak),2) if peak else None})
    assert peak < 10**(-45/20), (label,peak)

(root/'audio-video-audit.json').write_text(json.dumps(report,indent=2))
stills=root/'stills'
stills.mkdir(exist_ok=True)
wanted=matrix['targets']
select='+'.join(f'eq(n\\,{n})' for n in wanted)
run(ffmpeg+['-v','error','-y','-i',str(video),'-vf','select='+select,'-fps_mode','passthrough',
            str(stills/'export-%05d.png')])
for i, frame in enumerate(wanted,1):
    (stills/f'export-{i:05d}.png').rename(stills/f'frame-{frame:05d}.png')

def sheet(frames, output, columns=3):
    width=520
    height=318
    canvas=Image.new('RGB',(width*columns,height*((len(frames)+columns-1)//columns)),(14,24,34))
    draw=ImageDraw.Draw(canvas)
    for i, (frame, label) in enumerate(frames):
        x,y=i%columns*width,i//columns*height
        bitmap=ImageOps.contain(Image.open(stills/f'frame-{frame:05d}.png'),(width,292))
        canvas.paste(bitmap,(x,y))
        draw.text((x+10,y+299),f'{label}  /  Frame {frame}',fill=(255,255,255))
    canvas.save(output)
for scene in range(1,10):
    ident=f'S{scene:02}'
    sheet([(x['frame'],x['id']) for x in matrix['samples'] if x['id'].startswith(ident)],root/f'contact-{ident}.png')
for id in ['S03.03','S05.10','S06.04','S07.04','S08.05a','S09.06']:
    group=[(x['frame'],x['label']) for x in matrix['ranges'] if x['label'].startswith(id)]
    sheet(list(dict.fromkeys(group)),root/f'contact-{id}.png')
print(f"{frames} Video-Frames, {len(wanted)} extrahierte Stills, {len(grouped)} gemessene AAC-Passagen")
