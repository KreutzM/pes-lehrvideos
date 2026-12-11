import {englishMasterApproval} from '../../src/episodes/fan-control-01/d2/english-master.ts';
import {readFile} from 'node:fs/promises';
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {checkedPath,sha256} from './provenance.ts';
import {englishAssetDirectory,englishStereoGainDb} from '../../src/episodes/fan-control-01/d2/english.ts';
import type {EnglishD2Input,Word} from '../../src/episodes/fan-control-01/d2/timing.ts';
import {buildEnglishD2} from '../../src/episodes/fan-control-01/d2/timing.ts';
import manifest from '../../docs/episodes/fan-control-01/en/tts-requests.json' with {type:'json'};

export const englishReviewProfile = 'fan-en-production-review-hd';
export function englishGpuEvidence(markers:ReadonlySet<string>) {
  const contexts = [...markers].map(marker=>JSON.parse(decodeURIComponent(marker)) as {vendor?:string;renderer?:string;version?:string;reason?:string|null});
  if (!contexts.length || contexts.some(context=>context.reason!==null || !/AMD/i.test(context.vendor??'') ||
    !/ANGLE.*AMD.*radeonsi/i.test(context.renderer??'') || /swiftshader|llvmpipe|software/i.test(context.renderer??'') ||
    !/^WebGL 2\./.test(context.version??''))) throw new Error('EN-B: tatsächliche AMD/radeonsi-WebGL-Kontexte fehlen oder weichen ab.');
  return contexts;
}
export const englishReviewPaths = {
  alignment:'out/en-b/audio/whisperx-words.json',
  selection:'out/en-b/audio/raw/manifest.json',
  measurement:'out/en-b/audio/measurements.json',
  sync:'out/en-b/audio/sync-plan.json',
} as const;
type HashFile = {path:string;sha256:string};
type Selection = {id:string;slot:string;text:string;bodySha256:string;audioHash:string;file:string;duration:number};
type Alignment = {identity:{id:string;audioHash:string;text:string;language:string;whisperx:string;model:string};
  words:Word[];asr:unknown[]};
type Meter = {originalHash:string;outputHash:string;normalized:{integrated:number;truePeak:number;duration:number}};
type Evidence = {schemaVersion:1;locale:'en';synthetic:false;durationInFrames:number;propsSha256:string;srtSha256:string;
  files:Record<keyof typeof englishReviewPaths,string>};
type EnglishJob = {englishEvidence?:string;durationInFrames:number;d2Narration?:{srtSha256:string}};

export async function verifyEnglishReviewEvidence(root:string, job:EnglishJob, input:EnglishD2Input, propsHash:string, master=false) {
  const inputs:HashFile[] = [];
  async function load<T>(path:string, expected?:string) {
    const file = await checkedPath(root,path,'file');
    const bytes = await readFile(file);
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (expected!==undefined && digest!==expected) throw new Error('EN-B evidence hash mismatch: '+path);
    inputs.push({path,sha256:digest});
    return JSON.parse(bytes.toString('utf8')) as T;
  }
  if (!job.englishEvidence || !job.d2Narration) throw new Error('Missing EN-B evidence.');
  const evidence = await load<Evidence>(job.englishEvidence,master?englishMasterApproval.evidenceSha256:undefined);
  if (evidence.schemaVersion!==1 || evidence.locale!=='en' || evidence.synthetic!==false ||
      evidence.durationInFrames!==job.durationInFrames || evidence.propsSha256!==propsHash ||
      evidence.srtSha256!==job.d2Narration.srtSha256) {
    throw new Error('EN-B evidence does not match locale, duration, props or SRT.');
  }
  for (const role of Object.keys(englishReviewPaths) as (keyof typeof englishReviewPaths)[]) {
    if (!/^[a-f0-9]{64}$/.test(evidence.files?.[role])) throw new Error('Missing EN-B evidence hash: '+role);
  }
  const aligned = await load<Record<string,Alignment>>(englishReviewPaths.alignment,evidence.files.alignment);
  const selected = (await load<{passages:Selection[]}>(englishReviewPaths.selection,evidence.files.selection)).passages;
  const measured = await load<Record<string,Meter>>(englishReviewPaths.measurement,evidence.files.measurement);
  const plan = buildEnglishD2(input);
  const sync = await load<{durationInFrames:number;locale:string;synthetic:boolean;beats:unknown;s04:unknown;sections:unknown;audio:unknown}>(englishReviewPaths.sync,evidence.files.sync);
  const sections = plan.sections.map(({label,...section})=>label===undefined?section:{...section,label});
  const clips = [...plan.audio,...plan.s04.clips.map(c=>({id:c.id,src:c.src,trim:0,gainDb:englishStereoGainDb,
    start:c.startFrame+plan.s04Start,end:c.endFrame+plan.s04Start}))].sort((a,b)=>a.start-b.start);
  if (sync.durationInFrames!==job.durationInFrames || sync.locale!=='en' || sync.synthetic!==false ||
      !isDeepStrictEqual(sync.beats,plan.beats) || !isDeepStrictEqual(sync.s04,plan.s04) ||
      !isDeepStrictEqual(sync.sections,sections) || !isDeepStrictEqual(sync.audio,clips) ||
      selected.filter(row=>row.id!=='en-funding').length!==17) throw new Error('EN-B sync or selection is incomplete.');
  const receipts = new Map<string,{generationId:string;confirmedUsd:number;sha256:string}>();
  for (const take of [...input.passages,...input.s04.passages]) {
    const request = manifest.requests.find(row=>row.id===take.id && !row.optional);
    const selection = selected.find(row=>row.id===take.id);
    const alignment = aligned[take.id];
    const measurement = measured[take.id];
    if (!request || !selection || !alignment || !measurement ||
        !(selection.slot===take.id || /^retake-[1-5]$/.test(selection.slot)) ||
        selection.file!==selection.slot+'-'+selection.audioHash+'.wav' ||
        selection.text!==request.body.input || selection.bodySha256!==request.bodySha256 ||
        alignment.identity.id!==take.id || alignment.identity.audioHash!==selection.audioHash ||
        alignment.identity.text!==selection.text || alignment.identity.language!=='en' ||
        alignment.identity.model!=='WAV2VEC2_ASR_BASE_960H' || !alignment.identity.whisperx ||
        !alignment.asr.length || !isDeepStrictEqual(alignment.words,take.words) ||
        measurement.originalHash!==selection.audioHash || measurement.outputHash!==take.audioHash ||
        measurement.normalized.duration!==take.duration || selection.duration!==take.duration ||
        !(measurement.normalized.integrated>=-20 && measurement.normalized.integrated<=-18) ||
        !(measurement.normalized.truePeak<=-3) || ('gainDb' in take && take.gainDb!==englishStereoGainDb)) {
      throw new Error('EN-B selected speech or alignment mismatch: '+take.id);
    }
    const base = 'out/en-b/audit/'+selection.slot;
    const attempt = await load<{slot:string;id:string;bodySha256:string;textSha256:string}>(base+'.attempt.json');
    const result = await load<{slot:string;status:number;generationId:string;audioHash:string;file:string;duration:number;error:null}>(base+'.result.json');
    if (attempt.slot!==selection.slot || attempt.id!==take.id || attempt.bodySha256!==request.bodySha256 ||
        attempt.textSha256!==request.textSha256 || result.slot!==selection.slot || result.status!==200 ||
        !/^gen-tts-/.test(result.generationId) || result.audioHash!==selection.audioHash ||
        selection.file!==result.file || result.duration!==take.duration || result.error!==null) {
      throw new Error('EN-B request audit mismatch: '+take.id);
    }
    if (master) {
      const row = await load<{generationId:string;confirmedUsd:number;provider:string}>(base+'.billing.json');
      if (row.generationId!==result.generationId || row.provider!=='Google AI Studio' ||
          !Number.isFinite(row.confirmedUsd) || row.confirmedUsd<=0 || selection.slot!==take.id) {
        throw new Error('EN-C generation receipt does not match: '+take.id);
      }
      receipts.set(selection.slot+'.billing.json',{...row,sha256:inputs[inputs.length-1].sha256});
    }
    const rawPath = 'out/en-b/audio/raw/'+selection.file;
    const rawSha = await sha256(await checkedPath(root,rawPath,'file'));
    if (rawSha!==selection.audioHash) throw new Error('EN-B original WAV does not match: '+take.id);
    inputs.push({path:rawPath,sha256:rawSha});
    const rendered = 'public/'+englishAssetDirectory+'/'+take.audioHash+'.wav';
    inputs.push({path:rendered,sha256:take.audioHash});
  }
  if (master) {
    const pin = englishMasterApproval;
    const rows = [...receipts.entries()].sort(([a],[b])=>a<b?-1:1);
    const index = rows.map(([name,row])=>row.sha256+'  '+name+'\n').join('');
    if (rows.length!==17 || new Set(rows.map(([,row])=>row.generationId)).size!==17 ||
        rows.reduce((sum,[,row])=>sum+Math.round(row.confirmedUsd*1e7),0)!==2268925 ||
        createHash('sha256').update(index).digest('hex')!==pin.billingIndexSha256) {
      throw new Error('EN-C final teaching receipts do not match the audited batch.');
    }
    await load(pin.review+'.provenance.json',pin.reviewSidecarSha256);
    if (await sha256(await checkedPath(root,pin.review,'file'))!==pin.reviewSha256) {
      throw new Error('EN-C independently reviewed HD MP4 SHA-256 mismatch.');
    }
    inputs.push({path:pin.review,sha256:pin.reviewSha256});
  }
  return inputs;
}
