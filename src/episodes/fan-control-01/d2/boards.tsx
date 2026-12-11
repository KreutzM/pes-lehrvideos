import {useFanCopy} from "../locale";
import type {ReactNode} from 'react';
import {Panel, Shell, col} from '../visuals';
import type {SceneProps} from '../visuals';

export function math(text:string) {
  return text.split(/(\{[^}]+\})/).map((part,i) =>
    part.startsWith('{') ? <sub key={i} style={{fontSize:'65%',verticalAlign:'-0.25em'}}>{part.slice(1,-1)}</sub> : part);
}

export function Board({title, foot, rows, active, note, ...props}:SceneProps & {
  title:string; foot?:string; rows:readonly string[]; active?:number; note?:ReactNode;
}) {
  return <Shell {...props} title={title} foot={foot}>
    <Panel style={{padding:30}}>
      <div style={{display:'grid',gap:12}}>
        {rows.map((row,i)=><div key={row} data-fit style={{
          padding:'4px 18px',fontSize:47,lineHeight:1.2,background:col.background,
          borderLeft:'6px solid '+(i===(active??rows.length-1)?col.accent:col.grid),
          color:i===(active??rows.length-1)?col.text:col.muted,
        }}>{math(row)}</div>)}
      </div>
      {note&&<div data-fit style={{fontSize:33,color:col.muted,lineHeight:1.24,marginTop:20}}>{note}</div>}
    </Panel>
  </Shell>;
}

const proportional = [
  'e{k} = r − y{k}',
  'P{k} = K{p} · e{k}',
  'v{k} = u{0} + P{k}',
  'u{k} = clip(v{k}; 0; 1)',
] as const;
const equality = [
  'r − e{∞} = Ku{0} + KK{p} e{∞} − d',
  '−e{∞} = KK{p} e{∞} − d',
  '(1 + KK{p}) e{∞} = d',
  'e{∞} = d / (1 + KK{p})',
  'e{∞} = (600 rpm) / (1 + 3000/3000) = 300 rpm',
];

export function PBoard({id, stage, ...props}:SceneProps & {id:string;stage:number}) {
  const text = useFanCopy();
  const title=text("Der proportionale Regler");
  const foot=text("Lehrmodell · d in rpm · K in rpm/Duty · Kₚ in Duty/rpm");
  switch(id) {
    case 'S05.01': return <Board {...props} title={title} foot={foot} rows={[text("Gleiche Störung. Jetzt nur P.")]}
      note={text("Neuer Versuch · ideale Messung · Integralspeicher ausgeschaltet")}/>;
    case 'S05.02': return <Board {...props} title={text("Rechenschritt und Messwert")} foot={foot} rows={['T{k} = k · T{a}','T{a} = 50 ms','y{k} = n(T{k})']}
      note={text("k zählt die Rechenschritte. Die physikalische Drehzahl entwickelt sich stetig. Der Regler hält yₖ bis zum nächsten Tick.")} />;
    case 'S05.03': return <Board {...props} title={text("Vom Messwert zum P-Beitrag")} foot={foot} rows={proportional.slice(0,Math.max(1,stage))}
      note={stage>=2?text("Pₖ ist ein Tastgradbeitrag. Kₚ gibt an, wie viel Tastgrad pro rpm Regelabweichung hinzukommt."):text("r ist der Sollwert, yₖ der Messwert. Bei zu kleiner Drehzahl ist eₖ positiv.")}/>;
    case 'S05.04': return <Board {...props} title={text("Grundtastgrad und Begrenzung")} foot={foot} rows={proportional.slice(0,stage+1).map(row=>row===proportional[3]?text(row):row)}
      note={stage<3?text("Im unbelasteten Modell halten u₀ = 0,6 den Sollwert von 1800 rpm."):text("vₖ ist die berechnete Forderung. uₖ ist die Ausgabe im zulässigen Bereich 0 bis 1.")}/>;
    case 'S05.06': return <Board {...props} title={text("Beispiel im Gleichgewicht")} foot={foot}
      rows={['e{k} = 1800 rpm − 1500 rpm = 300 rpm',text("P{k} = (1 / (3000 rpm)) · 300 rpm = 0,1")].slice(0,Math.max(1,stage))}
      note={text("Gerundete Drehzahlen des Lehrbeispiels. 0,1 entspricht zehn Prozentpunkten Tastgrad.")} />;
    case 'S05.07': return <Board {...props} title={text("Vom P-Beitrag zur Ausgabe")} foot={foot}
      rows={[text("v{k} = 0,6 + 0,1 = 0,7"),text("u{k} = clip(0,7; 0; 1) = 0,7 = 70 %")].slice(0,Math.max(1,stage))}
      note={text("Sechzig Prozent Grundtastgrad plus zehn Prozentpunkte P-Beitrag.")}/>;
    case 'S05.07a': return <Board {...props} title={text("Gedankenexperiment bei gleicher Last")} foot={foot}
      rows={[text("Angenommen: n = r"),'e{k} = 0 ⇒ P{k} = 0','u{k} = u{0} = 60 %'].slice(0,stage+1)}
      note={stage>=2?text("60 % reichen nur im unbelasteten Arbeitspunkt. Mit Zusatzlast liefert der positive Fehler den P-Beitrag für 70 %."):text("Annahme für die Rechnung")}/>;
    case 'S05.08': return <Board {...props} title={text("Stationäre Streckengleichung")} foot={foot}
      rows={['dn/dt = 0','n{∞} = Ku{∞} − d'].slice(0,stage+1)}
      note={text("K = 3000 rpm pro Einheit Tastgrad. d = 600 rpm beschreibt die äquivalente Laststörung.")} />;
    case 'S05.09': return <Board {...props} title={text("In die Streckengleichung einsetzen")} foot={foot}
      rows={['r = Ku{0}','u{∞} = u{0} + K{p} e{∞}','n{∞} = r − e{∞}','r − e{∞} = K(u{0} + K{p} e{∞}) − d'].slice(0,Math.max(1,stage))}
      note={text("Voraussetzungen · konstante Last und konstanter Sollwert, idealer Messwert, keine Begrenzung.")} />;
    case 'S05.10': return <Board {...props} title={text("Verbleibenden Fehler herleiten")} foot={foot}
      rows={equality.slice(0,Math.max(1,stage))}
      note={stage===2?text("Links r und rechts Ku₀ bezeichnen denselben unbelasteten Sollwert. Beide Terme fallen beim Subtrahieren weg."):text("Stationäres, ungesättigtes P-Gleichgewicht im Lehrmodell")} />;
    default: return <Board {...props} title={text("Wie bleibt der Mehrtastgrad erhalten?")} foot={foot} rows={['P{k} = K{p} · e{k}',text("I hält den Beitrag aus vergangener Abweichung.")]}
      note={text("Der nächste Versuch ergänzt den P-Regler um einen Speicher.")} />;
  }
}
