const issuer='https://token.actions.githubusercontent.com';
const repo='oxygengeneration/oxygengeneration.github.io';
function decode(part){
  return Uint8Array.from(atob(part.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
}
const read=part=>JSON.parse(new TextDecoder().decode(decode(part)));
export const runner=(req,run,ticket)=>verify(req,run,ticket,'main','workflow_dispatch');
export const probe=(req,run)=>verify(req,run,'check','development','push');
async function verify(req,run,ticket,branch,event){
  try{
    const auth=req.headers.get('Authorization')||'';
    if(auth.length>12000||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth))return false;
    const [header,body,sig]=auth.slice(7).split('.');
    const {alg,kid}=read(header),claims=read(body);
    const now=Date.now()/1000;
    if(alg!=='RS256'||!kid||claims.iss!==issuer||claims.aud!=='oxygen:'+ticket||
       claims.repository!==repo||claims.repository_visibility!=='public'||
       claims.ref!=='refs/heads/'+branch||claims.event_name!==event||
       claims.workflow_ref!==repo+'/.github/workflows/oxygen-publish.yml@refs/heads/'+branch||
       String(claims.run_id)!==run||!(claims.exp>now&&claims.nbf<=now+30&&claims.iat>=now-600&&claims.iat<=now+30))return false;
    const res=await fetch(issuer+'/.well-known/jwks',{redirect:'manual'});
    if(!res.ok)return false;
    const jwk=(await res.json()).keys.find(k=>k.kid===kid&&k.kty==='RSA');
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(sig),new TextEncoder().encode(header+'.'+body));
  }catch{return false;}
}
