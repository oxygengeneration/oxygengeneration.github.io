// Uji OIDC tanpa paket, sesi pengguna, atau perubahan konten.
import assert from 'node:assert/strict';
const env=process.env;
assert.equal(env.GITHUB_REPOSITORY,'oxygengeneration/oxygengeneration.github.io');
assert.equal(env.GITHUB_REF,'refs/heads/development');
assert.equal(env.GITHUB_EVENT_NAME,'push');
let phase='OIDC';
try{
const id=await fetch(env.ACTIONS_ID_TOKEN_REQUEST_URL+'&audience=oxygen:check',{
  headers:{Authorization:'Bearer '+env.ACTIONS_ID_TOKEN_REQUEST_TOKEN},redirect:'error'
});
assert(id.ok,'OIDC tidak tersedia');
const proof=(await id.json()).value;
phase='Worker';
const r=await fetch('https://oxygen-cms.oxygenreactiono2.workers.dev/actions/diagnostic',{
  method:'POST',redirect:'error',headers:{Authorization:'Bearer '+proof,'X-Oxygen-Run':env.GITHUB_RUN_ID}
});
if(r.status!==202){
  phase='Worker HTTP '+r.status;
  throw Error();
}
}catch{
  console.error('::error::Pemeriksaan gagal pada '+phase);
  process.exitCode=1;
}
