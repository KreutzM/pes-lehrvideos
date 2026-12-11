"""Verify the encoded English review and make frame-indexed evidence sheets."""
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw

root = Path('out/en-b')
qa = root / 'qa'
audio = root / 'audio'
rate = 24000
frame_samples = rate // 30
ffmpeg = ['ffmpeg', '-nostdin', '-hide_banner', '-nostats']

def load(path):
    return json.loads(path.read_text())

def digest(path):
    with path.open('rb') as handle:
        return hashlib.file_digest(handle,'sha256').hexdigest()

def dump(path,value):
    path.write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n')

def run(command, log=None):
    process = subprocess.run(command,capture_output=True,check=False)
    if log is not None:
        log.write_bytes(process.stderr)
    if process.returncode:
        raise RuntimeError(process.stderr.decode(errors='replace')[-1600:])
    return process.stdout

def levels(args, log):
    run(ffmpeg+args+['-f','null','-'],qa/log)
    text = (qa/log).read_text()
    return {name:float(re.findall(pattern,text)[-1]) for name,pattern in {
        'lufs':r'Integrated loudness:\s+I:\s+(-?[\d.]+)',
        'lra':r'Loudness range:\s+LRA:\s+([\d.]+)',
        'truePeak':r'True peak:\s+Peak:\s+(-?[\d.]+)',
    }.items()}

def peak(pcm):
    level = float(np.max(np.abs(pcm))) if len(pcm) else 0
    return round(20*np.log10(level),3) if level else None

def measure_audio(video, sync):
    output = np.frombuffer(run(ffmpeg+['-v','error','-i',str(video),'-map','0:a:0',
                                       '-ar',str(rate),'-ac','1','-f','f32le','-']),dtype='<f4')
    by_take = defaultdict(list)
    cached = {}
    for clip in sync['audio']:
        path = Path('public')/clip['src']
        if path not in cached:
            with wave.open(str(path)) as wav:
                cached[path] = np.frombuffer(wav.readframes(wav.getnframes()),dtype='<i2').astype('float32')/32768
        data = cached[path]
        start,end,trim = [clip[k]*frame_samples for k in ('start','end','trim')]
        source = data[trim:trim+end-start]
        window = min(rate,len(source))
        offsets = []
        starts = np.linspace(0,len(source)-window,num=min(21,max(1,len(source)//window*2)),dtype=int)
        for group in np.array_split(starts,min(3,len(starts))):
            i = max(group,key=lambda n:float(np.dot(source[n:n+window],source[n:n+window])))
            signal = source[i:i+window]
            energy = np.dot(signal,signal)
            if energy < .001:
                continue
            position = start+i
            first,last = max(0,position-960),min(len(output)-window,position+960)
            region = output[first:last+window]
            correlation = np.correlate(region,signal,mode='valid')
            integral = np.concatenate([[0],np.cumsum(region**2,dtype='float64')])
            power = integral[window:]-integral[:-window]
            coefficient = correlation/np.sqrt(np.maximum(power,1e-10)*energy)
            index = int(np.argmax(coefficient))
            offsets.append({'samples':int(first+index-position),'rho':round(float(coefficient[index]),5),
                            'gainDb':round(10*np.log10(power[index]/energy),3)})
        assert offsets and all(abs(x['samples'])<=48 and x['rho']>=.96 and abs(x['gainDb'])<=.6
                               for x in offsets), (clip,offsets)
        by_take[clip['id']].append({'startFrame':clip['start'],'endFrame':clip['end'],'offsets':offsets})

    passages = {}
    for name,clips in by_take.items():
        graph = ';'.join(
            f"[0:a]atrim=start_sample={1600*c['startFrame']}:end_sample={1600*c['endFrame']},asetpts=PTS-STARTPTS[a{i}]"
            for i,c in enumerate(clips))
        graph += ';'+''.join(f'[a{i}]' for i in range(len(clips)))+f'concat=n={len(clips)}:v=0:a=1,ebur128=peak=true:framelog=verbose[audit]'
        meter = levels(['-i',str(video),'-filter_complex',graph,'-map','[audit]'],f'aac-{name}.log')
        assert -20<=meter['lufs']<=-18 and meter['truePeak']<=-2,(name,meter)
        passages[name] = dict(meter,clips=clips)
    assert len(passages)==17
    pauses = sync['pauses']+[{'id':s['id'],'start':s['start'],'end':s['end']}
                            for s in sync['sections'] if s['id'] in ('GAP','CHAPTER')]
    s04 = sync['s04']
    pauses.append({'id':'S04 end hold','start':sync['s04Start']+s04['clips'][-1]['endFrame'],
                   'end':sync['s04Start']+s04['durationInFrames']})
    for pause in pauses:
        start,end = [pause[k]*frame_samples for k in ('start','end')]
        # One AAC frame at either edit edge can carry codec ringing.
        pause['aacInteriorPeakDbfs'] = peak(output[start+1024:end-1024])
        assert pause['aacInteriorPeakDbfs'] is None or pause['aacInteriorPeakDbfs'] < -48,pause
    return passages,pauses

def validate_srt(path, sync):
    def milliseconds(timestamp):
        h,m,s,ms = map(int,re.split('[:,]',timestamp))
        return 3600000*h+60000*m+1000*s+ms
    cues = []
    prior = 0
    for i,block in enumerate(path.read_text().strip().split('\n\n'),1):
        number,timestamp,*lines = block.split('\n')
        start,end = map(milliseconds,timestamp.split(' --> '))
        length = len(' '.join(lines))
        assert int(number)==i and prior<=start<end and 0<len(lines)<=2 and max(map(len,lines))<=42
        assert length*1000 <= (end-start)*24
        assert all(end<=round(p['start']*1000/30) or start>=round(p['end']*1000/30) for p in sync['pauses'])
        prior = end
        cues.append(dict(startMs=start,endMs=end,cps=round(length*1000/(end-start),3),text=' '.join(lines)))
    approved = load(audio/'raw/manifest.json')['passages']
    expected = ' '.join(x['text'] for x in approved if x['id']!='en-funding')
    expected = expected.replace('Six hundred divided by two gives three hundred revolutions per minute.',
                                '600 divided by 2 gives 300 rpm.')
    assert ' '.join(x['text'] for x in cues)==expected
    return cues

def verify(video):
    sync = load(audio/'sync-plan.json')
    matrix = load(audio/'frames.json')
    provenance = load(Path(str(video)+'.provenance.json'))
    assert provenance['outputSha256']==digest(video)
    job = provenance['inputs']['job']
    assert (job['locale'],job['gl'],job['concurrency'],job['publicationAuthorized'],job['artifactRole'])==(
        'en','angle-egl',4,False,'diagnostic')
    assert all('radeonsi' in x['renderer'] for x in provenance['checks']['webgl'])
    srt = audio/'episode.en.srt'
    assert job['d2Narration']['srtSha256']==digest(srt)
    cues = validate_srt(srt,sync)
    probe = json.loads(run(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',str(video)]))
    dump(qa/'ffprobe.json',probe)
    v,a = probe['streams']
    frames = matrix['duration']
    assert (v['codec_name'],v['width'],v['height'],v['avg_frame_rate'],int(v['nb_read_frames']))==('h264',1280,720,'30/1',frames)
    assert (a['codec_name'],a['sample_rate'],a['channels'])==('aac','48000',2)
    assert float(v['start_time'])==float(a['start_time'])==0 and abs(float(a['duration'])-frames/30)<.045
    run(ffmpeg+['-v','error','-xerror','-i',str(video),'-f','null','-'],qa/'full-decode.log')
    meter = levels(['-i',str(video),'-map','0:a:0','-af','ebur128=peak=true:framelog=verbose'],'final-r128.log')
    assert meter['truePeak']<=-2,meter
    passages,pauses = measure_audio(video,sync)
    dump(qa/'media.json',{'videoSha256':digest(video),'srtSha256':digest(srt),'fullDecode':'exit 0',
        'durationInFrames':frames,'durationSeconds':frames/30,'program':meter,'passages':passages,
        'pauses':pauses,'captionCount':len(cues),'maxCps':max(c['cps'] for c in cues),
        'renderer':provenance['checks']['webgl']})
    dump(qa/'captions.json',cues)
    print(f'{frames} frames, {len(cues)} captions, 17 measured AAC passages, full decode')
    targets = sorted(map(int,matrix['targets']))
    output = root/'encoded-hd'
    output.mkdir(exist_ok=True)
    expressions = '+'.join(f'eq(n\\,{n})' for n in targets)
    run(ffmpeg+['-v','error','-n','-i',str(video),'-an','-vf','select='+expressions,
                '-fps_mode','passthrough','-start_number','0',str(output/'decoded-%05d.png')])
    for i,frame in enumerate(targets):
        (output/f'decoded-{i:05}.png').rename(output/f'frame-{frame:05}.png')
    print(f'{len(targets)} HD frames decoded from the verified MP4')

def make_sheets(source, suffix):
    matrix = load(audio/'frames.json')
    buckets = defaultdict(list)
    for value,labels in matrix['targets'].items():
        frame = int(value)
        for label in labels:
            if re.fullmatch(r'S\d\d\.\d\d[a-z]? middle',label):
                buckets[label[:3]].append((frame,label.removesuffix(' middle')))
            elif (re.match(r'^S04 (disturbance|feedback|error|recovery) ',label) or label.endswith(' hold middle')
                  or 'masked hold' in label or label.startswith(('S06.04 stationary','S06.04 movement','S06.04 first motion',
                                                                  'S06.04 second motion','S06.04 motion','S07.04 new I','S08.05a next tick'))):
                buckets['transitions'].append((frame,label))
            elif re.match(r'^S0[5678]\.\d\d[a-z]? reveal \d+ (before|start|end)$',label):
                buckets[label[:3]+'-reveals'].append((frame,label))
    assert sum(len(items) for key,items in buckets.items() if re.fullmatch(r'S\d\d',key))==76
    sheets = root/'sheets'
    sheets.mkdir(exist_ok=True)
    for name,items in buckets.items():
        for page,start in enumerate(range(0,len(items),8),1):
            rows = items[start:start+8]
            board = Image.new('RGB',(1080,30+320*((len(rows)+1)//2)),(10,25,36))
            draw = ImageDraw.Draw(board)
            draw.text((10,8),f'{name}   {suffix}   {page}',fill='white')
            for index,(frame,label) in enumerate(rows):
                x,y = 10+540*(index%2),34+320*(index//2)
                with Image.open(source/f'frame-{frame:05}.png') as image:
                    image.thumbnail((520,294),Image.Resampling.LANCZOS)
                    board.paste(image,(x,y))
                draw.text((x,y+296),f'{label}   f{frame}',fill='white')
            board.save(sheets/f'{suffix}-{name}-{page:02}.jpg',quality=92,optimize=True)
    print(f'{suffix}: 76 beat representatives and {sum(map(len,buckets.values()))-76} detailed rows')

if sys.argv[1]=='verify':
    verify(Path(sys.argv[2]))
elif sys.argv[1]=='sheets':
    make_sheets(Path(sys.argv[2]),sys.argv[3])
else:
    raise ValueError('Choose verify or sheets')
