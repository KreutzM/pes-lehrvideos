import {scenarioSnapshot,cursorSignals} from '../fan-control-demo/adapter.ts';
import {fanModel} from '../../models/fan-control/index.ts';
import type {ScenarioId,ModelState} from '../../models/fan-control/index.ts';
import {localCursor} from './timeline.ts';
import type {EpisodeCursor} from './timeline.ts';

/** I23-1 is already generic over all ScenarioIds: do not copy it or the physics.
 * Each comparison shares one absolute T and one event side. */
export function episodeSnapshots(cursor:EpisodeCursor){
  return cursor.scenarios.map(id=>({id,...scenarioSnapshot(id,cursor)}));
}
export function episodeSignals(cursor:EpisodeCursor,id:ScenarioId,start:number){
  if(!cursor.scenarios.includes(id))throw new RangeError('Scenario not in beat');
  return cursorSignals(id,cursor,start);
}
export function rotorPose(cursor:EpisodeCursor,id:ScenarioId,state:ModelState){
  if(!cursor.scenarios.includes(id)||state.scenarioId!==id||
    Math.abs(state.globalSeconds-cursor.T)>1e-12||
    state.side!==cursor.side)throw new RangeError('Rotor must use the current snapshot');
  const previous=localCursor(cursor.segment.id,Math.max(0,cursor.localFrame-1));
  if(!previous.scenarios.includes(id)||previous.T>cursor.T||cursor.localFrame===0)
    return {theta:state.theta,resolved:false};
  const model=fanModel(id);
  const prior=previous.side==='left'?model.leftLimit(previous.T):model.state(previous.T);
  const delta=state.theta-prior.theta;
  return {theta:state.theta,resolved:delta>=0&&delta<=Math.PI/12};
}
