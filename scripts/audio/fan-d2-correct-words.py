"""Corroborate CTC sentence tails against PCM quiet spans and free German ASR."""

import hashlib
import json
import math
import re
import subprocess
import sys
from pathlib import Path
from difflib import SequenceMatcher

base=Path('out/d2-v2/audio')
source=Path(sys.argv[1])
target=Path(sys.argv[2])
manifest_path=Path(sys.argv[3])
manifest={p['id']:p for p in json.loads(manifest_path.read_text())['passages']}
align=json.loads(source.read_text())
asr={r['id']:r['words'] for line in (base/'asr-timestamps.jsonl').read_text().splitlines() if (r:=json.loads(line))}
def norm(w): return ''.join(x for x in w.lower() if x.isalnum())
corrections=[]
for id,rec in align.items():
    p=manifest[id]
    file=manifest_path.parent/Path(p['file']).name
    assert hashlib.sha256(file.read_bytes()).hexdigest()==rec['identity']['audioHash']
    words=rec['words']
    recognized=asr.get(id,[])
    blocks=SequenceMatcher(None,[norm(w['word']) for w in words],[norm(w['word']) for w in recognized],autojunk=False).get_matching_blocks()
    matched={i+j:b+j for i,b,n in blocks for j in range(n)}
    log=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(file),'-af','silencedetect=n=-43dB:d=0.035','-f','null','-'],
                       capture_output=True,text=True,check=True).stderr
    gap_start=0
    gaps=[]
    for kind,t in re.findall(r'silence_(start|end): ([.\d]+)',log):
        if kind=='start': gap_start=float(t)
        else: gaps.append((gap_start,float(t)))
    # These two recognizer tokens use figures for spoken numbers. The manual
    # correspondence retains the recognizer times and verifies the quiet span.
    numerals={
        ('d2v2-s08-versuch',141):('Prozent.','Mit',',5%.','Mit'),
        ('d2v2-s09-fragen',16):('Umdrehung?','Zweitausend','Umdrehung?','2000'),
    }
    for i,w in enumerate(words[:-1]):
        nxt=words[i+1]
        if 'end' not in w or 'start' not in w or 'start' not in nxt:
            continue
        if not re.search(r'[.!?]$',w['word']):
            continue
        if any(start+.006<=nxt['start'] and end-.006>=w['end'] and
               math.ceil(max(start+.006,w['end'])*30)<=math.floor(min(end-.006,nxt['start'])*30) for start,end in gaps):
            continue
        manual=numerals.get((id,i))
        if manual and (w['word'],nxt['word'])==manual[:2]:
            pairs=[(a,b) for a,b in zip(recognized,recognized[1:])
                   if (a['word'],b['word'])==manual[2:] and abs(b['start']-nxt['start'])<1.0]
            if len(pairs)!=1: continue
            aw,an=pairs[0]
        elif i in matched:
            aw=recognized[matched[i]]
        elif i+1 in matched and matched[i+1]>=2:
            a,b=recognized[matched[i+1]-2:matched[i+1]]
            if norm(a['word']+b['word'])!=norm(w['word']): continue
            aw=dict(word=a['word']+' '+b['word'],start=a['start'],end=b['end'])
        else: continue
        if manual and (w['word'],nxt['word'])==manual[:2]: pass
        elif i+1 in matched: an=recognized[matched[i+1]]
        elif matched[i]+1<len(recognized):
            an=recognized[matched[i]+1]
            if SequenceMatcher(None,norm(nxt['word']),norm(an['word'])).ratio()<.86: continue
        else: continue
        options=[]
        for start,end in gaps:
            if start<w['start']+.09 or end-start<.075 or start>=w['end'] or start>nxt['start']-.06:
                continue
            if end<=aw['end'] or start>=an['start']+.02 or aw['end']>start+.12:
                continue
            if w['end']-start>1.8: continue
            options.append((min(end,nxt['start'])-start,start,end))
        if not options: continue
        _,start,end=max(options)
        before=w['end']; w['end']=round(start,6)
        corrections.append(dict(id=id,index=i,word=w['word'],neighbor=nxt['word'],originalEnd=before,
                                correctedEnd=w['end'],silence=[start,end],asr=[aw,an],audioHash=p['audioHash']))
target.write_text(json.dumps(align,ensure_ascii=False,indent=2))
target.with_name(target.stem+'-corrections.json').write_text(json.dumps(corrections,ensure_ascii=False,indent=2))
print('Akustisch belegte Korrekturen:',len(corrections))
