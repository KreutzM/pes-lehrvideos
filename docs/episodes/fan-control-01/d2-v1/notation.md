# Wissenschaftliche Notation und Variablenkonvention

**D2-v1 · 09.12.2026 · redaktioneller Entwurf, nicht freigegeben.** Refs #24 / Draft #34. Basis `80179e26104fe01db5309e25abcd9015f2f4af6e`; [verbindlicher Review](https://github.com/KreutzM/pes-lehrvideos/pull/34#pullrequestreview-6258694565). Nur Planung; kein TTS, keine Implementierung, keine Selbstfreigabe. Alte Dateien und Produktionsartefakte unverändert.

## Kanonische Schreibweise
Echte typografische Subskripte/Math-Renderer statt Plaintext und kollabierender HTML-Whitespace. Jede Gleichung eigener Block, eindeutige vertikale Abstände; Reveal schrittweise, alte Zeile lesbar. Kein `Kp` neben \(K_p\). Deutsch: Dezimalkomma im Bild, Rechendaten unverändert; rpm = U/min. Duty intern dimensionslos 0…1, Prozent = 100·u; P und I sind Beiträge, Prozentpunkte bei Addition.

| Symbol | Bedeutung / Einheit |
|---|---|
| \(T,t,T_k=kT_a\) | globale Modellzeit, relative Versuchszeit, globaler Reglertick [s]; \(t=T-T_E\), \(T_E=1\) s außer M6 |
| \(k,T_a\) | diskreter globaler Index, Abtastzeit 0,05 s; \(k_{\rm rel}=k-20\) bei Vorlauf |
| \(n(T),n_k,y_k,r\) | physikalische Drehzahl, Drehzahl am Tick, übernommener Messwert (zwischen Ticks gehalten), Sollwert [rpm]; ideal \(y_k=n_k\) nur am Tick |
| \(e_k,e_\infty\) | vorzeichenbehafteter Fehler / Grenzfehler [rpm] |
| \(K,K_p,K_i\) | Streckengewinn 3000 rpm/Duty; P-Gain Duty/rpm; I-Gain Duty/(rpm·s) |
| \(u_0,P_k,I_k,v_k,u_k\) | Grundtastgrad .6, P-Beitrag, alter I-Speicher, unbegrenzte Forderung, begrenzter Tastgrad [Duty] |
| \(d,N,\tau\) | äquivalente Laststörung [rpm], stationäres Ziel der Strecke [rpm], Zeitkonstante .8 s |
| \(\theta,\omega,J,M_{\rm motor},M_{\rm last}\) | Winkel [rad], Winkelgeschwindigkeit [rad/s], Trägheit [kg·m²], Momente [N·m]; Momente nur schematisch |
| \(p,\Delta t,f_{\rm cnt},\Delta c,c_1,c_2,M\) | Tachoperioden/U (2), Flankenabstand [s], Zähltakt [Hz], Zähldifferenz/Timestamps [Ticks], Modulus [Ticks]; M nur im Zählerkontext |
| \(a,b,z,\delta n_k\) | diskrete Streckenfaktoren \(a=e^{-T_a/\tau}\), \(b=K(1-a)\), Pol \(z=a-bK_p\) dimensionslos, Abweichung \(n_k-n_\infty\) [rpm]; b in rpm/Duty |
| \(A,\Delta I,\Delta r,\Delta n\) | Fehlerfläche [rpm·s], Speicherzuwachs [Duty], Soll-/Drehzahländerungen [rpm] |

## D34-3: P-Board

$$e_k=r-y_k$$
$$P_k=K_p\cdot e_k$$
$$v_k=u_0+P_k$$
$$u_k=\operatorname{clip}(v_k,0,1)$$

Clip = min(1,max(0,v_k)), kein zusätzlicher Regler. M2-P gerundetes Gleichgewicht: \(r=1800\), \(y=1500\), \(e=300\) rpm; \(K_p=1/3000\) Duty/rpm, \(P=0{,}1\), \(v=0{,}6+0{,}1=0{,}7\), \(u=0{,}7=70\,\%\). Bei Live-T=11 gerundete Labels verwenden, nicht analytische und abgetastete Werte als exakt identisch deklarieren.

Stationär, ideal \(y=n\), linearer nicht begrenzter Bereich, konstante Last, P ohne I und \(r=Ku_0\):
$$n_\infty=Ku_\infty-d$$
$$e_\infty=r-n_\infty,\quad u_\infty=u_0+K_p e_\infty$$
$$r-e_\infty=K(u_0+K_p e_\infty)-d$$
$$-e_\infty=KK_p e_\infty-d$$
$$(1+KK_p)e_\infty=d$$
$$e_\infty=\frac{d}{1+KK_p}=\frac{600}{1+3000/3000}=300\,\mathrm{rpm}$$
Keine Gültigkeit bei Clip, ungültigem Messwert oder nicht erreichtem Gleichgewicht suggerieren.

## Weitere Boards: redaktionelles Prüfregister
| Szene | Sollnotation / Prüfung |
|---|---|
| S01/S04 | \(e=r-y\) als zunächst unindizierter begrifflicher Abstand; S04 vorhandene Darstellung unverändert lassen, nur lokaler Review auf Lesbarkeit; keine Änderung ohne separate Freigabe. |
| S02 | \(T_{\rm PWM}=1/f_{\rm PWM}=40\,\mu s\); \(t_{\rm HIGH}=uT_{\rm PWM}=24\,\mu s\); \(t_{\rm LOW}=16\,\mu s\). \(J\,d\omega/dt=M_{\rm motor}-M_{\rm last}\) nur Prinzip; \(\tau\,dn/dt=N-n,\ N=\max(0,Ku-d)\); 63,2 % einer Änderung, nicht 63 % Enddrehzahl. |
| S03 | \(n=60/(p\Delta t)\), Sekunden; 60 s/min; \(f_{\rm tacho}=1/\Delta t\) optional mit Definition. \(\Delta c=(c_2-c_1)\bmod M,\ \Delta t=\Delta c/f_{\rm cnt}\). Timeout/Median keine physikalische Kurve. |
| S05 M3-H | \(\delta n_{k+1}=z\delta n_k\), \(|z|<1\) lokal ungesättigt; getrennte δn- und n-Skalen. a/b nur vertiefend mit Definition, vorzugsweise nicht im Hauptbild. |
| S06 | \(I=I_{\rm start}+K_i\int e\,dt\) als kontinuierliche Flächenidee, nicht Modellalgorithmus; digitale Rechtecke in S07. \(v_k=u_0+P_k+I_k\) und \(u_k=\operatorname{clip}(v_k,0,1)\) getrennt. Band \(|n-r|\le36\,\mathrm{rpm}\), Horizont 20 s, Tickkennwerte. |
| S07 | \(\Delta A_k=T_a e_k\), \(\Delta I_k=K_i T_a e_k\), \(I_{k+1}=I_k+\Delta I_k\); u_k benutzt I_k, nicht I_{k+1}; n stetig, u held. |
| S08 | \(v_k=u_0+P_k+I_k\), \(u_k=\operatorname{clip}(v_k,0,1)\) getrennt; \(I_{k+1}=I_k\) falls (v_k≥1 und e_k>0) oder (v_k≤0 und e_k<0), sonst \(I_k+K_iT_ae_k\). Kein I-Clipping auf [0,1]. |
| S09 | \(60/(2\cdot0{,}015)=2000\) rpm; \(\Delta n/\Delta r=(n-1800)/(r-1800)\) nur für M4-R, getrennte absolute/normierte Achsen. |

Alle Boards nach Umsetzung bei HD/FHD auf echte Subskripte, sichtbare Brüche, Multiplikationszeichen, Einheiten, Definitionsreihenfolge, Zeilenumbrüche und Kontrast prüfen. Keine Schreibweise als Änderung von Modellvariablen oder API verstehen.
