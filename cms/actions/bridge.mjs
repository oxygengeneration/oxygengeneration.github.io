import verification from './verification.mjs';
import {runner,probe} from './identity.mjs';
// No dispatch without explicit configuration. Review and publish are mutually exclusive.
import worker from '../worker.mjs';
import {hash,sql,limit} from '../auth.mjs';
const api='https://api.github.com/repos/oxygengeneration/oxygengeneration.github.io/actions/workflows/oxygen-review.yml/dispatches';
function keyReady(env){
  try{
    const key=JSON.parse(env.SIGNING_KEY);
    return key.x===verification.x&&key.y===verification.y&&!!key.d;
  }catch{return false;}
}
const publishing=env=>env.ACTIONS_PUBLISH==='enabled'&&env.ACTIONS_REVIEW!=='enabled'&&!!env.ACTIONS_DISPATCH_TOKEN&&keyReady(env);
const headers={'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
const reply=(status,message)=>new Response(JSON.stringify({message}),{status,headers});
async function dispatch(env,publish,ticket){
  return fetch(publish?api.replace('oxygen-review.yml','oxygen-publish.yml'):api,{method:'POST',redirect:'manual',
    headers:{'User-Agent':'OxyGen-Studio',Authorization:'Bearer '+env.ACTIONS_DISPATCH_TOKEN,
      Accept:'application/vnd.github+json','Content-Type':'application/json'},
    body:JSON.stringify({ref:'main',inputs:{ticket}})});
}
async function diagnostic(req,env){
  const run=req.headers.get('X-Oxygen-Run');
  if(req.method!=='POST'||new URL(req.url).origin!==env.ORIGIN||!publishing(env)||!/^\d{1,20}$/.test(run||''))return reply(404,'Nonaktif');
  const check=req.headers.get('X-Oxygen-Mode')==='verify';
  if(!(check?await runner(req,run,'verify'):await probe(req,run)))return reply(403,'Identitas ditolak');
  if(check){
    const key=await crypto.subtle.importKey('jwk',JSON.parse(env.SIGNING_KEY),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
    const pub=await crypto.subtle.importKey('jwk',verification,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const alg={name:'ECDSA',hash:'SHA-256'},bytes=crypto.getRandomValues(new Uint8Array(32));
    const sig=await crypto.subtle.sign(alg,key,bytes);
    if(!await crypto.subtle.verify(alg,pub,sig,bytes))return reply(503,'Verifikasi gagal');
    return reply(200,'Identitas dan kunci terverifikasi');
  }
  await limit(env,'probe:'+run,1);
  const job=await dispatch(env,true,'verify');
  return job.ok?reply(202,'Pemeriksaan diterima'):reply(502,'Periksa izin Actions');
}
export default {
  async fetch(req,env){
    const url=new URL(req.url);
    const publish=publishing(env);
    if(url.pathname==='/actions/diagnostic'){
      try{return await diagnostic(req,env);}catch{return reply(503,'Pemeriksaan gagal');}
    }
    if(!['/actions/dispatch','/actions/publish','/actions/pickup'].includes(url.pathname))
      return worker.fetch(req,{...env,canPublish:publish});
    if((url.pathname==='/actions/publish'&&!publish)||(url.pathname==='/actions/dispatch'&&publish))
      return reply(404,'Nonaktif');
    if((!publish&&env.ACTIONS_REVIEW!=='enabled')||!env.ACTIONS_DISPATCH_TOKEN||
       (!publish&&!(env.ACTIONS_PICKUP_KEY?.length>=40))||req.method!=='POST'||url.origin!==env.ORIGIN)
      return reply(404,'Nonaktif');
    try{
      if(url.pathname==='/actions/pickup'){
        const ticket=req.headers.get('X-Oxygen-Job');
        if(publish!==(req.headers.get('X-Oxygen-Mode')==='publish'))return reply(403,'Mode salah');
        if(!/^[0-9a-f-]{36}$/.test(ticket||'')||
           (!publish&&await hash(req.headers.get('Authorization')||'')!==await hash('Bearer '+env.ACTIONS_PICKUP_KEY)))
          return reply(403,'Ditolak');
        if(publish){
          const run=req.headers.get('X-Oxygen-Run');
          if(!/^[1-9]\d{0,19}$/.test(run||'')||!await runner(req,run,ticket))return reply(403,'Run tidak valid');
          const started=await sql(env,"UPDATE releases SET state='running',run=? WHERE ticket=? AND state='queued' AND started>? RETURNING revision",run,ticket,Date.now()-900000).first();
          if(!started)return reply(410,'Tiket telah dipakai');
        }
        const row=await sql(env,'DELETE FROM action_jobs WHERE ticket=? AND expires>? RETURNING revision,bundle',publish?'publish:'+ticket:ticket,Date.now()).first();
        if(!row)return reply(410,'Tidak tersedia');
        const ready=await sql(env,"SELECT 1 AS ok FROM revisions WHERE rev=? AND phase='ready' AND NOT EXISTS (SELECT 1 FROM revisions WHERE parent=?)",row.revision,row.revision).first();
        if(!ready)return reply(409,'Versi berubah');
        return new Response(row.bundle,{headers});
      }
      // Delegate the full session, CSRF, admin, revision and signature checks.
      let actor;
      const result=await worker.fetch(new Request(env.ORIGIN+'/package',req),{...env,onPackage:uid=>{actor=uid;}});
      if(!result.ok)return result;
      const bundle=await result.text();
      if(new TextEncoder().encode(bundle).length>1500000)return reply(413,'Gunakan paket manual');
      const {revision,expires}=JSON.parse(JSON.parse(bundle).payload);
      const ticket=crypto.randomUUID();
      if(publish){
        if(!actor)return reply(403,'Sesi tidak valid');
        const started=await sql(env,`INSERT OR IGNORE INTO releases(ticket,revision,slug,actor,started,state)
          SELECT ?,rev,slug,?,?,'queued' FROM revisions WHERE rev=? AND NOT EXISTS
          (SELECT 1 FROM releases WHERE revision=? AND state='published') RETURNING ticket`,ticket,actor,Date.now(),revision,revision).first();
        if(!started)return reply(409,'Revisi sudah terbit atau sedang diproses. Periksa riwayat.');
      }
      await sql(env,'DELETE FROM action_jobs WHERE expires<=?',Date.now()).run();
      const key=publish?'publish:'+ticket:ticket;
      const stored=await sql(env,'INSERT OR IGNORE INTO action_jobs VALUES(?,?,?,?) RETURNING ticket',key,revision,expires,bundle).first();
      if(!stored){
        if(publish)await sql(env,"UPDATE releases SET state='failed' WHERE ticket=?",ticket).run();
        return reply(409,'Revisi sedang diperiksa');
      }
      const job=await dispatch(env,publish,ticket);
      if(!job.ok){
        if(publish)await sql(env,"UPDATE releases SET state='failed' WHERE ticket=? AND state='queued'",ticket).run();
        await sql(env,'DELETE FROM action_jobs WHERE ticket=?',key).run();
        return reply(502,[401,403].includes(job.status)?'Periksa masa berlaku token, izin Actions dan kuota.':'GitHub menolak permintaan. Periksa workflow.');
      }
      return reply(202,publish?'Publikasi masuk antrean GitHub. Periksa hasilnya di Actions.':'Pemeriksaan dimulai');
    }catch{return reply(503,'Integrasi tidak tersedia');}
  }
};
