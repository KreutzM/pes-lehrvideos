import {mkdir, open, readFile, readdir, rename, unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {OpenRouterTts} from '../../src/audio/openrouter.ts';
import {sha256} from '../../src/audio/pipeline.ts';
import {inspectWav, pcmToWav} from '../../src/audio/wav.ts';
import {requests} from './fan-en-requests.ts';

const endpoint = 'https://openrouter.ai/api/v1/audio/speech';
const audit = 'out/en-b/audit';
const raw = 'out/en-b/audio/raw';
const maximumUsd = 1;
const maximumAttempts = 23;
const entries = requests();

type Attempt = {
  slot:string; id:string; reason:string|null; bodySha256:string; textSha256:string;
  reservedUsd:number; at:string;
};
type Outcome = {
  slot:string; completedAt:string; status:number|null; generationId:string|null; requestId:string|null;
  provider:string|null; usageUsd:number|null; confirmedUsd:number|null; file:string|null;
  audioHash:string|null; duration:number|null; error:string|null;
};

async function syncDirectory(directory:string) {
  const descriptor = await open(directory,'r');
  try { await descriptor.sync(); } finally { await descriptor.close(); }
}

async function writeRecord(directory:string, name:string, data:unknown) {
  const fd = await open(join(directory,name),'wx',0o600);
  try {
    await fd.writeFile(typeof data==='string'?data:JSON.stringify(data,null,2)+'\n');
    await fd.sync();
  } finally { await fd.close(); }
  await syncDirectory(directory);
}

async function main() {
  const args = process.argv.slice(2);
  const [mode,...selection] = args;
  const fundingRaw = 'out/en-c/funding/raw';
  const audioDirectory = mode==='funding'?fundingRaw:raw;
  const manifest = {version:1,locale:'en',endpoint,retakeSlots:5,requests:entries};
  if (JSON.stringify(manifest,null,2)+'\n' !== await readFile(
    'docs/episodes/fan-control-01/en/tts-requests.json','utf8')) throw new Error('Das freigegebene Manifest weicht ab.');
  const pilots = ['en-s03-messung','en-s04-a','en-s04-b'];
  const paid = entries.filter(entry=>!entry.optional);
  const requested = mode==='pilot' && !selection.length ? pilots
    : mode==='remaining' && !selection.length ? paid.map(entry=>entry.id).filter(id=>!pilots.includes(id))
    : mode==='reconcile' && !selection.length ? []
    : mode==='retake' && selection.length===2 && selection[1].trim() && paid.some(entry=>entry.id===selection[0]) ? [selection[0]]
    : mode==='funding' && selection.length===1 && selection[0].trim() ? ['en-funding'] : null;
  if (!requested) throw new Error('Aufruf: pilot | remaining | reconcile | retake <id> <Begründung> | funding <Begründung>');
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY fehlt');
  const headers = {Authorization:'Bearer '+key};
  async function get(path:string, authenticated=false) {
    const response = await fetch('https://openrouter.ai/api/v1/'+path,{
      headers:authenticated?headers:{},signal:AbortSignal.timeout(20000),redirect:'error',
    });
    if (!response.ok) throw new Error('OpenRouter GET '+path.split('?')[0]+': HTTP '+response.status);
    return (await response.json()).data;
  }
  async function billing(generationId:string) {
    const generation = await get('generation?id='+encodeURIComponent(generationId),true);
    const amount = generation.total_cost;
    if (!Number.isFinite(amount) || amount<0 || generation.provider_name!=='Google AI Studio') {
      throw new Error('Abrechnung oder Provider der Generation weicht ab.');
    }
    return {generationId,confirmedUsd:amount,provider:generation.provider_name};
  }
  await mkdir(audit,{recursive:true,mode:0o700});
  await mkdir(audioDirectory,{recursive:true,mode:0o700});
  await writeRecord(audit,'production.lock',{pid:process.pid});
  try {
    const data = await get('models/google/gemini-3.8-flash-tts/endpoints');
    const route = data.endpoints.find((r:{tag:string})=>r.tag==='google-ai-studio');
    if (!route || route.status!==0 || Number(route.pricing.prompt)!==0.0000005 ||
      Number(route.pricing.completion)!==0.000009 || !(route.context_length>0 && route.context_length<=32768) ||
      !(route.max_completion_tokens>0 && route.max_completion_tokens<=16384)) {
      throw new Error('Tarif, Verfügbarkeit oder Tokenobergrenze der genehmigten Route weichen ab.');
    }
    const tariff = {route:route.tag,name:route.name,promptUsd:Number(route.pricing.prompt),
      completionUsd:Number(route.pricing.completion),contextTokens:route.context_length,
      maxOutputTokens:route.max_completion_tokens};
    // Reserve the entire advertised input and output limits plus a billing margin.
    const reservedUsd = tariff.promptUsd*tariff.contextTokens + tariff.completionUsd*tariff.maxOutputTokens + 0.006;
    const run = new Date().toISOString().replace(/:/g,'-');
    const readBudget = () => get('key',true);
    const opening = await readBudget();
    await writeRecord(audit,run+'.preflight.json',{mode,tariff,keyRemainingUsd:opening.limit_remaining,
      estimatedInitialUsd:[0.27,0.31],reservedPerRequestUsd:reservedUsd,maxUsd:maximumUsd,maxAttempts:maximumAttempts});
    const names = await readdir(audit);
    const attempts:Attempt[] = [];
    const outcomes = new Map<string,Outcome>();
    let used = 0;
    for (const name of names.filter(name=>name.endsWith('.attempt.json')).sort()) {
      const row = JSON.parse(await readFile(join(audit,name),'utf8')) as Attempt;
      const item = entries.find(entry=>entry.id===row.id);
      if (!item || name!==row.slot+'.attempt.json' || item.bodySha256!==row.bodySha256 ||
        item.textSha256!==row.textSha256 || row.reservedUsd!==reservedUsd) throw new Error('Ungültiger Budgeteintrag: '+name);
      attempts.push(row);
      const outcomePath = row.slot+'.result.json';
      if (names.includes(outcomePath)) {
        const outcome = JSON.parse(await readFile(join(audit,outcomePath),'utf8')) as Outcome;
        if (outcome.slot!==row.slot) throw new Error('Inkonsistentes Ergebnis: '+name);
        outcomes.set(row.slot,outcome);
        // The key's cumulative usage can lag by one or more requests. Only an
        // exact generation receipt may release its maximum-price reservation.
        let receipt = names.includes(row.slot+'.billing.json')
          ? JSON.parse(await readFile(join(audit,row.slot+'.billing.json'),'utf8')) : null;
        if (!receipt && outcome.generationId) {
          receipt = await billing(outcome.generationId).catch(()=>null);
          if (receipt) await writeRecord(audit,row.slot+'.billing.json',receipt);
        }
        const cost = receipt?.generationId===outcome.generationId && receipt?.provider==='Google AI Studio'
          && Number.isFinite(receipt.confirmedUsd) && receipt.confirmedUsd>=0 ? receipt.confirmedUsd : row.reservedUsd;
        used += cost;
      } else {
        used += row.reservedUsd;
        throw new Error('Ein früherer POST hat kein Ergebnis. Erst den offenen Versuch klären: '+row.slot);
      }
    }
    if (mode==='remaining' && pilots.some(id=>!outcomes.get(id)?.audioHash)) throw new Error('Zuerst Pilotaufnahmen prüfen.');
    for (const id of requested) {
      const entry = entries.find(item=>item.id===id)!;
      const retakes = attempts.filter(row=>row.slot.startsWith('retake-'));
      const slot = mode==='retake' ? 'retake-'+(retakes.length+1) : id;
      const reason = mode==='retake' ? selection[1] : mode==='funding' ? selection[0] : null;
      if (outcomes.get(slot)?.audioHash && mode!=='retake') {
        const previous = outcomes.get(slot)!;
        if (sha256(await readFile(join(audioDirectory,previous.file!)))!==previous.audioHash) throw new Error('Vorhandene WAV stimmt nicht: '+slot);
        continue;
      }
      if (mode==='retake' && (!attempts.some(row=>row.id===id) || retakes.length>=5)) {
        throw new Error('Kein genehmigter Ersatzslot für '+id);
      }
      if (attempts.length>=maximumAttempts || attempts.some(row=>row.slot===slot) || used+reservedUsd>maximumUsd) {
        throw new Error('Kein weiterer genehmigter POST innerhalb des Request- und USD-Budgets: '+slot);
      }
      const before = await readBudget();
      if (!(before.limit_remaining>=reservedUsd) || !Number.isFinite(before.usage)) throw new Error('Aktives Schlüssellimit zu niedrig.');
      const attempt:Attempt = {slot,id,reason,bodySha256:entry.bodySha256,textSha256:entry.textSha256,
        reservedUsd,at:new Date().toISOString()};
      const result:Outcome = {slot,completedAt:'',status:null,generationId:null,requestId:null,provider:null,
        usageUsd:null,confirmedUsd:null,file:null,audioHash:null,duration:null,error:null};
      const body = JSON.stringify(entry.body);
      if (sha256(body)!==entry.bodySha256) throw new Error('Request-Hash weicht ab.');
      await writeRecord(audit,slot+'.attempt.json',attempt);
      attempts.push(attempt);
      const client = new OpenRouterTts(key,entry.body.model,async (url, init)=>{
        if (url!==endpoint || init?.method!=='POST') throw new Error('Unerwarteter TTS-Aufruf.');
        const response = await fetch(url,{...init,body,redirect:'error',signal:AbortSignal.timeout(240000)});
        result.status = response.status;
        result.requestId = response.headers.get('x-request-id');
        result.generationId = response.headers.get('x-generation-id');
        return response;
      });
      try {
        const audio = await client.synthesize({text:entry.body.input,voice:entry.body.voice,
          instructions:entry.body.instructions,language:'en'});
        const wav = pcmToWav(audio.audio);
        result.duration = inspectWav(wav).duration;
        result.audioHash = sha256(wav);
        result.file = slot+'-'+result.audioHash+'.wav';
        const fd = await open(join(audioDirectory,result.file),'wx',0o600);
        try { await fd.writeFile(wav); await fd.sync(); } finally { await fd.close(); }
        await syncDirectory(audioDirectory);
      } catch(error) {
        result.error = error instanceof Error ? error.message.split('\n')[0] : 'TTS fehlgeschlagen';
      }
      for (let poll=0;poll<5;poll++) {
        if (poll) await new Promise(resolve=>setTimeout(resolve,2000));
        try {
          const after = await readBudget();
          const delta = after.usage-before.usage;
          if (Number.isFinite(delta) && delta>0) result.usageUsd = delta;
          if (result.generationId) {
            const receipt = await billing(result.generationId);
            result.confirmedUsd = receipt.confirmedUsd;
            result.provider = receipt.provider;
          }
          if (result.confirmedUsd!==null || (!result.generationId && result.usageUsd!==null)) break;
        } catch { /* The full reservation remains in force when billing evidence is unavailable. */ }
      }
      used += result.confirmedUsd ?? reservedUsd;
      result.completedAt=new Date().toISOString();
      await writeRecord(audit,slot+'.result.json',result);
      const selected = entries.filter(item=>item.optional===(mode==='funding')).flatMap(item=>{
        const row = [...attempts].reverse().find(a=>a.id===item.id && (a.slot===slot ? result.audioHash : outcomes.get(a.slot)?.audioHash));
        const outcome = row && (row.slot===slot ? result : outcomes.get(row.slot));
        return outcome ? [{id:item.id,text:item.body.input,file:outcome.file,audioHash:outcome.audioHash,
          duration:outcome.duration,slot:row.slot,bodySha256:item.bodySha256}] : [];
      });
      const tmp = run+'-'+slot+'.manifest.tmp';
      await writeRecord(audioDirectory,tmp,{passages:selected});
      await rename(join(audioDirectory,tmp),join(audioDirectory,'manifest.json'));
      await syncDirectory(audioDirectory);
      console.log(slot, result.status, result.duration, result.confirmedUsd, 'USD; charged or reserved to date:',used.toFixed(7));
      if (result.error || !result.audioHash || result.provider && result.provider!=='Google AI Studio') {
        throw new Error('Aufnahme angehalten: '+slot+' '+(result.error??'Provider weicht ab'));
      }
      outcomes.set(slot,result);
    }
    if (mode==='reconcile') {
      console.log(attempts.length,'POST-Versuche;',used.toFixed(7),'USD, inklusive offener Reservierungen');
    }
  } finally {
    await unlink(join(audit,'production.lock'));
    await syncDirectory(audit);
  }
}

main().catch(error=>{
  console.error(error instanceof Error ? error.message.split('\n')[0] : 'EN-TTS fehlgeschlagen');
  process.exitCode = 1;
});
