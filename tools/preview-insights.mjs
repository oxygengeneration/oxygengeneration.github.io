import {createServer} from 'node:http';
import {readFile, realpath} from 'node:fs/promises';
import {resolve, sep} from 'node:path';

const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',
  xml:'application/xml',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',webp:'image/webp',
  avif:'image/avif',woff2:'font/woff2',txt:'text/plain; charset=utf-8',pdf:'application/pdf',
  vtt:'text/vtt',mp4:'video/mp4'};
const root=await realpath('.');
const host='127.0.0.1:5514';
createServer(async(req,res)=>{
  try {
    if(req.headers.host!==host || !['GET','HEAD'].includes(req.method)) throw Error();
    const url=new URL(req.url,'http://'+host);
    if(url.pathname==='/') {
      res.writeHead(302,{Location:'/index.html'});
      return res.end();
    }
    const name=url.pathname.slice(1);
    if(/^assets\/[^/]+\.(png|jpg|jpeg)$/i.test(name))throw Error();
    if(!/^(?:robots\.txt|[\w-]+\.(?:js|css|html|xml|png)|preview-activities\/articles\.json|data\/(?:articles|content)\.json|(?:preview-insights|preview-activities|research|insights)\/[\w-]+\.html|(?:assets|resources)\/[\w/-]+\.[a-zA-Z0-9]+)$/.test(name)) throw Error();
    const file=await realpath(resolve(name));
    const mime=types[name.split('.').pop().toLowerCase()];
    if(!mime || !file.startsWith(root+sep) || file!==resolve(name)) throw Error();
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:body);
  } catch { res.writeHead(404); res.end(); }
}).listen(5514,'127.0.0.1',()=>console.log('http://'+host+'/index.html'));
