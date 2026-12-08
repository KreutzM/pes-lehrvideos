import type {ControlMode} from './physics.ts';

export interface Change {
  readonly tick: number;
  readonly r?: number;
  readonly d?: number;
  readonly bias?: number;
}
export interface ScenarioConfig {
  readonly id: string;
  readonly eventTime: number;
  readonly horizon: number;
  readonly K: number;
  readonly tau: number;
  readonly Ta: number;
  readonly initialN: number;
  readonly initialR: number;
  readonly bias: number;
  readonly kp: number;
  readonly ki: number;
  readonly mode: ControlMode;
  readonly antiWindup: boolean;
  readonly feedback: 'ideal' | 'tacho-observation';
  readonly changes: readonly Change[];
}

const standard = {K:3000,tau:.8,Ta:.05,eventTime:1,initialN:1800,initialR:1800,bias:.6,kp:1/3000,ki:1/1200,antiWindup:false,feedback:'ideal'} as const;
const load = [{tick:20,d:600}];
const smallLoad = [{tick:20,d:100}];
const windup = [{tick:20,r:3600},{tick:100,r:1800}];

function scenario(id:string, mode:ControlMode, duration:number, changes:readonly Change[], overrides:Partial<ScenarioConfig>={}): ScenarioConfig {
  return Object.freeze({...standard,id,mode,kp:mode==='open'?0:standard.kp,ki:mode==='PI'?standard.ki:0,horizon:1+duration,...overrides,changes:Object.freeze(changes.map(c=>Object.freeze({...c})))});
}
export const scenarios = Object.freeze({
  'M1':scenario('M1','open',4,[{tick:20,bias:.6}],{initialN:1200,bias:.4}),
  'M2-open':scenario('M2-open','open',10,load),
  'M2-P':scenario('M2-P','P',10,load),
  'M2-PI':scenario('M2-PI','PI',10,load),
  'M3-zero':scenario('M3-zero','P',10,load,{kp:0,ki:0}),
  'M3-small':scenario('M3-small','P',10,load,{kp:1/6000,ki:0}),
  'M3-medium':scenario('M3-medium','P',10,load,{kp:1/3000,ki:0}),
  'M3-large':scenario('M3-large','P',10,load,{kp:1/1500,ki:0}),
  'M3-H-stable':scenario('M3-H-stable','P',10,smallLoad,{kp:.008,ki:0}),
  'M3-H-unstable':scenario('M3-H-unstable','P',10,smallLoad,{kp:.012,ki:0}),
  'M4-small':scenario('M4-small','PI',20,load,{ki:1/12000}),
  'M4-medium':scenario('M4-medium','PI',20,load),
  'M4-large':scenario('M4-large','PI',20,load,{ki:1/300}),
  'M4-R-1900':scenario('M4-R-1900','PI',4,[{tick:20,r:1900}]),
  'M4-R-2000':scenario('M4-R-2000','PI',4,[{tick:20,r:2000}]),
  'M5-noAW':scenario('M5-noAW','PI',12,windup),
  'M5-AW':scenario('M5-AW','PI',12,windup,{antiWindup:true}),
  'M6':scenario('M6','open',.1,[],{eventTime:0,horizon:.1,initialN:1200,initialR:1200,bias:.4,feedback:'tacho-observation'}),
});
export type ScenarioId=keyof typeof scenarios;
