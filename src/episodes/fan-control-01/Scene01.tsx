import {useFanCopy, useLegacyNumbers} from "./locale";
import {episodeSnapshots} from './adapter';
import {Shell,Rig,Cards,Plot,Question,Panel,col} from './visuals';
import type {SceneProps} from './visuals';

export function Scene01(props:SceneProps){
  const text = useFanCopy();
  const {fmt, percent} = useLegacyNumbers();
  const c=props.cursor, snap=episodeSnapshots(c)[0],s=snap.state;
  const before=s.d===0;
  const time=s.relativeSeconds;
  return <Shell {...props} title={text("Warum hält der Lüfter seine Drehzahl nicht?")} foot={text("Offene Steuerung · Last d als äquivalente Drehzahlstörung")}>
    <Rig cursor={c} snapshot={snap} height={c.beat==='predict'?340:400}>
      <Cards items={[{label:text("Drehzahl n"),value:fmt(s.n)+' rpm'},{label:text("Tastgrad u"),value:percent(s.u)}]}/>
      <Panel style={{display:'flex',alignItems:'center',gap:20}}>
        <svg width="100" height="62" viewBox="0 0 100 62" role="img" aria-label={text("Schematische Belastungsrichtung")}>
          <path d="M92 31 H12 M12 31 L37 8 M12 31 L37 54" fill="none" stroke={before?col.muted:col.amber} strokeWidth="7"/>
        </svg><div data-fit style={{fontSize:36}}>{before?text("Zusatzlast noch nicht wirksam"):text("Zusatzlast d = ")+fmt(s.d)+' rpm'}</div>
      </Panel>
    </Rig>
    {c.beat==='predict'?<Question detail={text("Der Ansteuerbefehl bleibt bei 60 %.")}>{text("Bleibt auch die Drehzahl gleich?")}</Question>:
      c.beat==='open-loop'?<Panel height={200} style={{padding:8}}>
        <svg width="1744" height="182" role="img" aria-label={text("Offener Wirkungsablauf mit fehlender Rückmeldung")}>
          <g fontSize="32" fill={col.text} textAnchor="middle">
            <rect x="50" y="12" width="300" height="80" rx="8" fill={col.background} stroke={col.border}/><text x="200" y="61">{text("Festes u")}</text>
            <rect x="660" y="12" width="300" height="80" rx="8" fill={col.background} stroke={col.border}/><text x="810" y="61">{text("Lüfter")}</text>
            <path d="M350 52 H660 M642 40 L660 52 L642 64 M960 52 H1450 M1432 40 L1450 52 L1432 64" fill="none" stroke={col.accent} strokeWidth="4"/>
            <text x="505" y="37">u</text><text x="1220" y="37">n</text>
            <path d="M1450 60 V148 H1070 M610 148 H200 V92" fill="none" stroke={col.muted} strokeWidth="3" strokeDasharray="12 10"/>
            <text x="840" y="158" fill={col.amber}>{text("Was fehlt?")}</text>
          </g>
        </svg>
      </Panel>:<Plot id="s01-n" title={text("Drehzahl bei festem Tastgrad")} unit="rpm" xDomain={[-1,5]} yDomain={[1000,2000]} xDivisions={6} yDivisions={2} cursor={time} height={210}
        series={[{...snap.history.n,id:'n',label:'n',role:'open'}]} events={before?[]:[{time:0,label:text("Last d")}]}/>}
  </Shell>;
}
