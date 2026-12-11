import {useFanCopy} from "./locale";
import {signalStyles} from '../../design/scientific-style';
import {kiMetrics,response} from './metrics';
import type {Snapshot} from './metrics';
import {col,roles} from './visuals';
const gains=['Ki = 1/12000','Ki = 1/1200','Ki = 1/300'];
/** Retrospective plot; only accepts a completed experiment. No live cursor or
 * fabricated value at the right boundary of the detail window. */
export function M4ReviewPlot({snapshots,zoom,stage,markers,d2=false}:{snapshots:readonly Snapshot[];zoom:boolean;stage:number;markers?:readonly number[];d2?:boolean}){
  const text = useFanCopy();
  const ms=snapshots.map(kiMetrics),end=zoom?3:20;
  const x=(t:number)=>135+t/end*1070,y=(n:number)=>308-(n-1500)/400*230;
  return <svg width="1760" height="385" role="img" aria-label={text("Abgeschlossenes M4-Experiment, Band- und Spitzenwertmarkierungen")} style={{background:col.panel,borderRadius:12,flexShrink:0}}>
    <g fill={col.text} fontSize="30">
      <text x="24" y="37" fontWeight="700">{zoom?text("Rückblick · Detail 0–3 s (Versuch bei t = 20 s beendet)"):text("Abgeschlossen · gesamtes Experiment 0–20 s")}</text>
      <rect x="135" y={y(1836)} width="1070" height={y(1764)-y(1836)} fill={col.grid} opacity=".55"/>
      {[1500,1600,1700,1800,1900].map(n=><g key={n}><line x1="135" x2="1205" y1={y(n)} y2={y(n)} stroke={col.grid} strokeWidth="2"/><text x="120" y={y(n)+10} textAnchor="end">{n}</text></g>)}
      {[1764,1836].map(n=><line key={n} x1="135" x2="1205" y1={y(n)} y2={y(n)} stroke={col.muted} strokeDasharray="5 7" strokeWidth="2"/>)}
      <line x1="135" x2="1205" y1={y(1800)} y2={y(1800)} stroke={col.text} strokeDasharray="16 12" strokeWidth="3"/>
      {Array.from({length:zoom?4:5},(_,i)=>i*(zoom?1:5)).map(t=><g key={t}><line x1={x(t)} x2={x(t)} y1="78" y2="308" stroke={col.grid} strokeWidth="2"/><text x={x(t)} y="345" textAnchor="middle">{t}</text></g>)}
      <text x="135" y="68" fill={col.muted}>n [rpm]</text><text x="1205" y="68" textAnchor="end" fill={col.muted}>t [s]</text>
      {snapshots.map((s,i)=>{
        const style=signalStyles[roles[i]],m=ms[i];
        const showTicks=stage>=1&&(!markers||markers.includes(i));
        const pts=response(s.history.n).samples.filter(p=>p.time<=end);
        return <g key={s.id}>
          <polyline points={pts.map(p=>x(p.time)+','+y(p.value!)).join(' ')} fill="none" stroke={style.color} strokeWidth="5" strokeDasharray={style.dash}/>
          {showTicks&&m.outsidePoint&&m.outsidePoint.time<=end&&(()=>{
            const a=x(m.outsidePoint.time),b=y(m.outsidePoint.value!),crossY=zoom?b:b+(m.outsidePoint.value!>1836?-22:22);
            return <g><line x1={a} y1={b} x2={a} y2={crossY} stroke={style.color} strokeWidth="2"/>
              <path d={'M '+(a-7)+' '+(crossY-7)+' l14 14 m-14 0 l14 -14'} fill="none" stroke={style.color} strokeWidth="4"/></g>;
          })()}
          {showTicks&&m.inside<=end&&<g><line x1={x(m.inside)} x2={x(m.inside)} y1={y(m.insidePoint.value!)} y2="308" stroke={style.color} strokeDasharray="3 7" strokeWidth="2"/><circle cx={x(m.inside)} cy={y(m.insidePoint.value!)} r="9" stroke={style.color} strokeWidth="4" fill={col.panel}/></g>}
          {zoom&&stage>=2&&<path d={'M '+x(m.peak.time)+' '+(y(m.maxN)-11)+' l11 11 -11 11 -11 -11 Z'} stroke={style.color} strokeWidth="4" fill={col.panel}/>}
          <line x1="1240" x2="1305" y1={110+i*55} y2={110+i*55} stroke={style.color} strokeWidth="5" strokeDasharray={style.dash}/>
          <text x="1320" y={120+i*55}>{d2?gains[i].replace('Ki','Kᵢ'):gains[i]}</text>
        </g>;
      })}
      <text x="1240" y="66" fill={col.muted}>Band: 1764–1836 rpm</text>
      <text x="1240" y="293" fill={col.muted}>{stage>=1?text("× außen · ○ im Band"):text("Soll: 1800 rpm")}</text>
      {zoom&&stage>=2&&<text x="1240" y="339" fill={col.muted}>{text("◇ Maximum (Tick)")}</text>}
      <text x="135" y="377" fill={col.muted}>{zoom?text("Kleines ")+(d2?'Kᵢ':'Ki')+text(": Eintritt erst bei 16,90 s (außerhalb des Zooms)."):text("Band inkl. Grenzen · letzter Außentick / nächster Innentick · bis t = 20 s")}</text>
    </g>
  </svg>;
}
