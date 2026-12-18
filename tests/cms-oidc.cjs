// Run from cms/. Synthetic JWT and JWKS only, no production bindings.
const {Miniflare,convertV4MiniflareOptions}=require(process.env.LOCALAPPDATA+'/OxyGenCMS-CLI/node_modules/miniflare');
const {generateKeyPairSync,sign}=require('node:crypto');
const assert=require('node:assert/strict');
const identity=require('node:fs').readFileSync('actions/identity.mjs','utf8');
const script=identity+"\nexport default {async fetch(req){return Response.json(await probe(req,'123'))}}";
const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk=publicKey.export({format:'jwk'});
let redirect=false;
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{
  name:'test',modules:true,script,compatibilityDate:'2026-01-01',
  outboundService:async req=>{
    assert.equal(req.url,'https://token.actions.githubusercontent.com/.well-known/jwks');
    return redirect?Response.redirect('https://other.invalid/'):Response.json({keys:[{...jwk,kid:'test'}]});
  }
}]}));
const repository='oxygengeneration/oxygengeneration.github.io',now=Math.floor(Date.now()/1000);
const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
const body=enc({alg:'RS256',kid:'test'})+'.'+enc({
  iss:'https://token.actions.githubusercontent.com',aud:'oxygen:check',repository,
  repository_visibility:'public',run_id:'123',event_name:'push',ref:'refs/heads/development',
  workflow_ref:repository+'/.github/workflows/oxygen-publish.yml@refs/heads/development',
  nbf:now-5,iat:now,exp:now+300
});
const signature=sign('sha256',Buffer.from(body),privateKey).toString('base64url');
const check=async()=> (await mf.dispatchFetch('https://studio.invalid',{
  headers:{Authorization:'Bearer '+body+'.'+signature}
})).json();
(async()=>{
  assert.equal(await check(),true);
  redirect=true;
  assert.equal(await check(),false);
  console.log('OK workerd OIDC, tanda tangan sah dan redirect ditolak');
})().finally(()=>mf.dispose());
