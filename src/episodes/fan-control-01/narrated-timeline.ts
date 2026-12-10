import {localCursor,segments} from './timeline.ts';
import type {EpisodeCursor,SegmentId} from './timeline.ts';
import type {EpisodeNarrationPlan} from './narration.ts';

type SceneId=Exclude<SegmentId,'TITLE'|'S04'|'SOURCES'>;
type Point={frame:number;old:number;hold?:boolean};
/** Each scene uses the reviewed silent scene as a seekable visual score. Anchors
 * start transitions at measured words. Question holds jump only on the answer. */
export function narratedEpisodeCursor(id:SceneId,frame:number,plan:EpisodeNarrationPlan):EpisodeCursor{
 const scene=plan.scenes.find(s=>s.id===id);
 if(!scene||!Number.isSafeInteger(frame)||frame<scene.start||frame>=scene.end)throw Error('Episode-Szenenframe ungültig.');
 const c=plan.cues;
 const cue=(name:string,old:number,hold=false):Point=>{const x=c[name];if(!x)throw Error('Fehlender Regieanker: '+name);return {frame:x.frame,old,hold};};
 const last=segments.find(s=>s.id===id)!.duration-1;
 const points:Record<SceneId,Point[]>={
  S01:[cue('s01-01',150),cue('s01-02',300,true),cue('s01-03',450),cue('s01-04',1050)],
  S02:[cue('s02-01',0),cue('s02-02',360),cue('s02-03',720),cue('s02-04',960),cue('s02-05',1410)],
  S03:[cue('s03-01',0),cue('s03-02',450),cue('s03-second',600),cue('s03-03',1050,true),cue('s03-04',1200),cue('s03-05',1500),cue('s03-06',1740),cue('s03-07',2040),cue('s03-08',2280)],
  S05:[cue('s05-01',0),cue('s05-02',300),cue('s05-03',660),cue('s05-04',960),cue('s05-05',1620),cue('s05-06',1770,true),cue('s05-07',1890),cue('s05-08',2340),cue('s05-limit',2430)],
  S06:[cue('s06-01',0),cue('s06-02',480),cue('s06-03',720),cue('s06-negative',750,true),cue('s06-04',1380),cue('s06-05',1380,true),cue('s06-06',1500),cue('s06-band-small',2370,true),cue('s06-07',2820)],
  S07:[cue('s07-01',0),cue('s07-02',540),cue('s07-03',900),cue('s07-04',1260),cue('s07-05',1710),cue('s07-pot',1710),cue('s07-tacho',1860),cue('s07-regler',2010),cue('s07-display',2160),cue('s07-06',2310)],
  S08:[cue('s08-01',0),cue('s08-02',240),cue('s08-03',990),cue('s08-04',1860),cue('s08-negative',2010),cue('s08-lower',2010)],
  S09:[cue('s09-01',0),cue('s09-02',0,true),cue('s09-03',240),cue('s09-04',390,true),cue('s09-05',540),cue('s09-06',690),cue('s09-07',1110),cue('s09-08',1410),cue('s09-09',1560)],
 };
 const ordered=points[id];
 const initial:Point={frame:scene.start,old:0};
 const end:Point={frame:scene.end,old:last};
 const all=[initial,...ordered.filter(p=>p.frame>scene.start&&p.frame<scene.end),end];
 for(let i=1;i<all.length;i++)if(all[i].frame<=all[i-1].frame||all[i].old<all[i-1].old)throw Error('Regieanker nicht monoton: '+id);
 let prev=all[0],next=all[1];
 for(let i=1;i<all.length;i++){if(frame<all[i].frame){next=all[i];break;}prev=all[i];}
 const old=prev.hold?prev.old:Math.floor(prev.old+(next.old-prev.old)*(frame-prev.frame)/(next.frame-prev.frame));
 const cursor=localCursor(id,Math.max(0,Math.min(last,old)));
 return prev.hold&&cursor.mode==='move'?{...cursor,mode:'hold'}:cursor;
}
