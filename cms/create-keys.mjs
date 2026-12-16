import {mkdirSync,realpathSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join,sep} from 'node:path';
import assert from 'node:assert/strict';

const base=join(homedir(),'.oxygen-studio','signing');
mkdirSync(base,{recursive:true,mode:0o700});
assert(!realpathSync(base).toLowerCase().startsWith((realpathSync('.')+sep).toLowerCase()));
const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
for(const name of ['private','public']){
  const jwk=await crypto.subtle.exportKey('jwk',pair[name+'Key']);
  writeFileSync(join(base,name+'.jwk'),JSON.stringify(jwk),{mode:0o600,flag:'wx'});
}
console.log('Pasangan kunci baru di direktori privat pengelola. Jangan bagikan private.jwk.');
