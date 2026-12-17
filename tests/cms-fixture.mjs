import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../cms/worker.mjs';
import {hash} from '../cms/auth.mjs';
export async function fixture(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync('cms/schema.sql','utf8'));
  db.exec(readFileSync('cms/actions/publication.sql','utf8'));
  const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const pub=await crypto.subtle.exportKey('jwk',pair.publicKey);
  const env={ORIGIN:'https://cms.invalid',CLIENT_ID:crypto.randomUUID(),CLIENT_SECRET:crypto.randomUUID(),
    SIGNING_KEY:JSON.stringify(await crypto.subtle.exportKey('jwk',pair.privateKey)),
    ROLES:JSON.stringify({1:'admin',2:'editor',3:'writer',4:'writer'}),
    DB:{prepare(q){
      const st=db.prepare(q);
      const bind=(...values)=>{
        const args=values.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v);
        return {first:()=>st.get(...args),all:()=>({results:st.all(...args)}),run:()=>st.run(...args)};
      };
      return {...bind(),bind};
    }},
    ASSETS:{fetch(req){
      const path=new URL(req.url).pathname;
      const type={css:'text/css',js:'text/javascript',webp:'image/webp',woff2:'font/woff2'}[path.split('.').pop()];
      return new Response(readFileSync('cms/bundle'+path),{headers:{'Content-Type':type||'application/octet-stream'}});
    }}};
  const call=(path,user={},body,extra={})=>worker.fetch(new Request(env.ORIGIN+path,{
    method:body===undefined?'GET':'POST',headers:{cookie:user.cookie||'',origin:env.ORIGIN,'x-studio':user.token||'',
      'content-type':'application/json',...Object.fromEntries(new Headers(extra))},body:body instanceof Uint8Array?body:JSON.stringify(body)
  }),env);
  async function login(id,expected=303){
    const start=await call('/login');
    assert.equal(start.status,303);
    const cookie=start.headers.get('set-cookie').split(';')[0];
    const url=new URL(start.headers.get('location'));
    const callback='/callback?code=fixture&state='+url.searchParams.get('state');
    assert.equal((await call('/callback?code=x&state=invalid',{cookie})).status,403);
    const original=global.fetch;
    let r;
    try{
      global.fetch=async(urlString,init)=>{
        assert.equal(init.redirect,'manual');
        if(urlString==='https://github.com/login/oauth/access_token'){
          assert.equal(await hash(init.body.get('code_verifier')),url.searchParams.get('code_challenge'));
          assert.equal(init.body.get('redirect_uri'),env.ORIGIN+'/callback');
          return Response.json({access_token:crypto.randomUUID(),scope:'',expires_in:28800,
            refresh_token:crypto.randomUUID(),refresh_token_expires_in:15897600});
        }
        assert.equal(urlString,'https://api.github.com/user');
        return Response.json({id});
      };
      r=await call(callback,{cookie});
    }finally{global.fetch=original;}
    assert.equal(r.status,expected);
    if(expected!==303)return;
    assert.match(r.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax/);
    assert.equal((await call(callback,{cookie})).status,403);
    const user={cookie:r.headers.get('set-cookie').split(';')[0]};
    user.token=(await (await call('/state',user)).json()).token;
    assert(user.token);
    return user;
  }
  return {db,env,pub,call,login};
}
