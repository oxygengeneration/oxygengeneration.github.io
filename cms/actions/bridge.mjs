// Offline adapter. Not imported by worker.mjs or included in wrangler.toml.
import worker from '../worker.mjs';
import {hash,sql} from '../auth.mjs';
const api='https://api.github.com/repos/oxygengeneration/oxygengeneration.github.io/actions/workflows/oxygen-review.yml/dispatches';
const headers={'Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
const reply=(status,message)=>new Response(JSON.stringify({message}),{status,headers});
export default {
  async fetch(req,env){
    const url=new URL(req.url);
    if(!['/actions/dispatch','/actions/pickup'].includes(url.pathname))return worker.fetch(req,env);
    if(env.ACTIONS_REVIEW!=='enabled'||!env.ACTIONS_DISPATCH_TOKEN||!env.ACTIONS_PICKUP_KEY||
       env.ACTIONS_PICKUP_KEY.length<40||req.method!=='POST'||url.origin!==env.ORIGIN)
      return reply(404,'Nonaktif');
    try{
      if(url.pathname==='/actions/pickup'){
        const ticket=req.headers.get('X-Oxygen-Job');
        if(!/^[0-9a-f-]{36}$/.test(ticket||'')||
           await hash(req.headers.get('Authorization')||'')!==await hash('Bearer '+env.ACTIONS_PICKUP_KEY))
          return reply(403,'Ditolak');
        const row=await sql(env,'DELETE FROM action_jobs WHERE ticket=? AND expires>? RETURNING revision,bundle',ticket,Date.now()).first();
        if(!row)return reply(410,'Tidak tersedia');
        const ready=await sql(env,"SELECT 1 AS ok FROM revisions WHERE rev=? AND phase='ready' AND NOT EXISTS (SELECT 1 FROM revisions WHERE parent=?)",row.revision,row.revision).first();
        if(!ready)return reply(409,'Versi berubah');
        return new Response(row.bundle,{headers});
      }
      // Delegate the full session, CSRF, admin, revision and signature checks.
      const result=await worker.fetch(new Request(env.ORIGIN+'/package',req),env);
      if(!result.ok)return result;
      const bundle=await result.text();
      if(new TextEncoder().encode(bundle).length>1500000)return reply(413,'Gunakan paket manual');
      const {revision,expires}=JSON.parse(JSON.parse(bundle).payload);
      const ticket=crypto.randomUUID();
      await sql(env,'DELETE FROM action_jobs WHERE expires<=?',Date.now()).run();
      const stored=await sql(env,'INSERT OR IGNORE INTO action_jobs VALUES(?,?,?,?) RETURNING ticket',ticket,revision,expires,bundle).first();
      if(!stored)return reply(409,'Revisi sedang diperiksa');
      const job=await fetch(api,{method:'POST',redirect:'manual',
        headers:{'User-Agent':'OxyGen-Studio',Authorization:'Bearer '+env.ACTIONS_DISPATCH_TOKEN,
          Accept:'application/vnd.github+json','Content-Type':'application/json'},
        body:JSON.stringify({ref:'main',inputs:{ticket}})});
      if(!job.ok){
        await sql(env,'DELETE FROM action_jobs WHERE ticket=?',ticket).run();
        return reply(502,'Permintaan GitHub gagal');
      }
      return reply(202,'Pemeriksaan dimulai');
    }catch{return reply(503,'Integrasi tidak tersedia');}
  }
};
