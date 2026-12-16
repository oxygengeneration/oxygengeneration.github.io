export function requireThat(ok,status=403,message='Akses ditolak'){
  if(!ok) throw Object.assign(new Error(message),{status});
}
export const sql=(env,q,...args)=>env.DB.prepare(q).bind(...args);
const random=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
export async function hash(value){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
}
const cookie=(value,seconds)=>'__Host-oxygen='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+seconds;
const redirect=(location,value,seconds)=>new Response(null,{status:303,headers:{location,'Set-Cookie':cookie(value,seconds)}});
function role(env,id){
  const roles=JSON.parse(env.ROLES);
  requireThat(/^[1-9]\d*$/.test(id)&&Object.hasOwn(roles,id)&&['admin','editor','writer'].includes(roles[id]));
  return roles[id];
}
export async function limit(env,key,max){
  const minute=Math.floor(Date.now()/60000);
  const result=await sql(env,'INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits',
    minute+':'+await hash(key),minute+2).first();
  requireThat(result.hits<=max,429,'Batas permintaan tercapai. Coba lagi pada menit berikutnya.');
}
export async function authenticate(req,env,path){
  const url=new URL(req.url);
  requireThat(url.protocol==='https:'&&url.origin===env.ORIGIN&&env.CLIENT_ID&&env.CLIENT_SECRET&&env.ROLES,503,'Studio belum aktif.');
  const now=Date.now();
  const sid=/(?:^|; *)__Host-oxygen=([a-f0-9]{64})(?:;|$)/.exec(req.headers.get('cookie')||'')?.[1];
  const key=sid?await hash(sid):'';
  const callback=env.ORIGIN+'/callback';
  if(path==='/login'||path==='/callback'){
    requireThat(req.method==='GET');
    await limit(env,'auth:'+req.headers.get('cf-connecting-ip'),12);
    if(path==='/login'){
      const state=random(), verifier=random(), id=random();
      await sql(env,'DELETE FROM sessions WHERE expires<=?',now).run();
      await sql(env,'DELETE FROM limits WHERE expires<=?',Math.floor(now/60000)).run();
      if(key)await sql(env,'DELETE FROM sessions WHERE key=?',key).run();
      await sql(env,'INSERT INTO sessions VALUES(?,?,?,?)',await hash(id),'oauth:'+state,verifier,now+300000).run();
      const query=new URLSearchParams({client_id:env.CLIENT_ID,redirect_uri:callback,state,scope:'',
        code_challenge:await hash(verifier),code_challenge_method:'S256'});
      return redirect('https://github.com/login/oauth/authorize?'+query,id,300);
    }
    const code=url.searchParams.get('code');
    requireThat(key&&code&&code.length<=256);
    const pending=await sql(env,'DELETE FROM sessions WHERE key=? AND uid=? AND expires>? RETURNING csrf',
      key,'oauth:'+url.searchParams.get('state'),now).first();
    requireThat(pending);
    const headers={Accept:'application/json','User-Agent':'OxyGen-Studio'};
    // Workers exposes redirects as non-OK responses in manual mode.
    const token=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers,redirect:'manual',
      body:new URLSearchParams({client_id:env.CLIENT_ID,client_secret:env.CLIENT_SECRET,redirect_uri:callback,code,code_verifier:pending.csrf})});
    requireThat(token.ok);
    const auth=await token.json();
    requireThat(auth.access_token&&!auth.scope);
    const user=await fetch('https://api.github.com/user',{redirect:'manual',headers:{...headers,Authorization:'Bearer '+auth.access_token}});
    requireThat(user.ok);
    const uid=String((await user.json()).id);
    role(env,uid);
    const id=random();
    await sql(env,'INSERT INTO sessions VALUES(?,?,?,?)',await hash(id),uid,random(),now+1800000).run();
    return redirect('/',id,1800);
  }
  const session=key&&await sql(env,'SELECT * FROM sessions WHERE key=? AND expires>?',key,now).first();
  if(!session||session.uid.startsWith('oauth:')){
    if(path==='/'&&req.method==='GET')return new Response('<!doctype html><html lang="id"><meta name="viewport" content="width=device-width"><title>OxyGen Studio</title><h1>OxyGen Editorial Studio</h1><p>Khusus anggota redaksi terdaftar.</p><a href="/login">Masuk dengan GitHub</a></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
    requireThat(false,401,'Sesi berakhir. Masuk kembali.');
  }
  session.role=role(env,session.uid);
  requireThat(req.method==='GET'||req.method==='POST',405);
  if(req.method==='POST'){
    requireThat(req.headers.get('Origin')===env.ORIGIN&&req.headers.get('X-Studio')===session.csrf);
    if(path==='/logout'){
      await sql(env,'DELETE FROM sessions WHERE key=?',key).run();
      return new Response('{}',{headers:{'Set-Cookie':cookie('',0)}});
    }
    await limit(env,'write:'+session.uid,30);
  }else if(path==='/state')await limit(env,'state:'+session.uid,30);
  return session;
}
