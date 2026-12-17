import {existsSync,realpathSync,openSync,readSync,closeSync} from 'node:fs';

import {resolve} from 'node:path';
export const esc = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
export function check(value, message) {
  if (!value) throw new Error(message);
}
export function asset(path, type = /\.(webp|avif|jpg|png)$/) {
  check(typeof path === 'string' && /^(assets|resources)\/[\w/-]+\.[a-z0-9]+$/.test(path)
    && !/^assets\/[^/]+\.(png|jpg|jpeg)$/i.test(path)
    && type.test(path) && existsSync(path) && realpathSync(path)===resolve(path), 'Aset lokal tidak valid: ' + path);
  return path;
}
export function https(url) {
  const link = new URL(url);
  check(link.protocol === 'https:' && !link.username && !link.password, 'URL tidak aman');
  return esc(link.href);
}
export function webpSize(path){
  let width,height;
  const bytes=Buffer.alloc(30);
  const fd=openSync(path,'r');
  try{check(readSync(fd,bytes,0,30,0)===30,'Header gambar tidak lengkap');}
  finally{closeSync(fd);}
  const kind=bytes.toString('ascii',12,16);
  check(bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP' &&
    ['VP8 ','VP8X','VP8L'].includes(kind),'WebP tidak valid');
  if(kind==='VP8 '){width=bytes.readUInt16LE(26)&16383;height=bytes.readUInt16LE(28)&16383;}
  if(kind==='VP8X'){width=1+bytes.readUIntLE(24,3);height=1+bytes.readUIntLE(27,3);}
  if(kind==='VP8L'){const bits=bytes.readUInt32LE(21);width=1+(bits&16383);height=1+((bits>>>14)&16383);}
  check(width&&height,'Dimensi WebP tidak valid');
  return {width,height};
}

export function picture(path, alt, prefix, eager = false) {
  asset(path);
  const original = path.startsWith('assets/insights/') && /-([1-9]\d*)w\.webp$/.test(path);
  const small = original ? path.replace(/-\d+w\.webp$/, '-640w.webp') : {
    'assets/hero/hero-main.webp':'assets/hero/hero-main-960w.webp',
    'assets/services/climate-wind.webp':'assets/insights/climate-wind-640w.webp',
    'assets/services/water-river.webp':'assets/insights/water-river-640w.webp'
  }[path];
  const forest = path === 'assets/hero/hero-main.webp';
  const {width,height}=path.endsWith('.webp')?webpSize(path):{width:1200,height:800};
  const srcset = small && small!==path && existsSync(small) && width>640 ? ' srcset="'+prefix+asset(small)+' '+(forest?960:640)+'w, '+prefix+path+' '+width+'w" sizes="(max-width: 700px) 94vw, '+(eager? '780':'400')+'px"' : '';
  return '<img src="'+prefix+asset(path)+'"'+srcset+' alt="'+esc(alt)+'" width="'+width+'" height="'+height+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';
}

function inline(line) {
  return esc(line).replace(/\+\+([^+]+)\+\+/g,'<u>$1</u>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g,'<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (_, label, url) =>
      '<a href="'+https(url.replaceAll('&amp;','&'))+'">'+label+'</a>');
}
export function markdown(source, prefix) {
  const lines = source.trim().split('\n');
  const toc = [], blocks = [];
  let i = 0;
  const take = re => {
    const group = [];
    while (i < lines.length && re.test(lines[i])) group.push(lines[i++]);
    return group;
  };
  while (i < lines.length) {
    const line = lines[i];
    const heading = /^(##|###) (.+)/.exec(line);
    if (!line.trim()) { i++; continue; }
    if (heading) {
      const level = heading[1].length;
      check(level === 2 || toc.length, 'H3 memerlukan H2');
      const id = 'bagian-'+(toc.length+1);
      toc.push('<li class="level-'+level+'"><a href="#'+id+'">'+esc(heading[2])+'</a></li>');
      blocks.push('<h'+level+' id="'+id+'">'+esc(heading[2])+'</h'+level+'>');
    } else if (/^(- |\d+\. )/.test(line)) {
      const tag = line.startsWith('-')?'ul':'ol';
      const rows = take(tag==='ul'?/^- /:/^\d+\. /);
      blocks.push('<'+tag+'>'+rows.map(x=>'<li>'+inline(x.replace(/^(- |\d+\. )/,''))+'</li>').join('')+'</'+tag+'>');
      continue;
    } else if (line.startsWith('|')) {
      const rows = take(/^\|/).map(x=>x.replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));
      check(rows.length>=3 && rows[1].every(x=>/^:?-{3,}:?$/.test(x)) && rows.every(x=>x.length===rows[0].length),'Format tabel');
      blocks.push('<div class="table-scroll" tabindex="0" role="region" aria-label="Tabel artikel"><table><thead><tr>'+
        rows[0].map(x=>'<th scope="col">'+inline(x)+'</th>').join('')+'</tr></thead><tbody>'+
        rows.slice(2).map(r=>'<tr>'+r.map(x=>'<td>'+inline(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
      continue;
    } else if (line.startsWith('![')) {
      const images = take(/^!\[/).map(x=>{
        const m = /^!\[([^\]]+)\]\(([^ ]+) "(.+)"\)$/.exec(x);
        check(m,'Gambar memerlukan alt dan kredit');
        return '<figure>'+picture(m[2],m[1],prefix)+'<figcaption>'+esc(m[3])+'</figcaption></figure>';
      });
      blocks.push('<div class="story-gallery">'+images.join('')+'</div>');
      continue;
    } else if (line.startsWith('> ')) {
      const quote = take(/^> /).map(x=>x.slice(2)).join(' ');
      blocks.push(quote.startsWith('[!SCIENCE] ') ? '<aside class="science"><strong>Catatan ilmiah</strong><p>'+inline(quote.slice(11))+'</p></aside>' : '<blockquote>'+inline(quote)+'</blockquote>');
      continue;
    } else if (line.startsWith('::video ')) {
      const [file, track,...title] = line.slice(8).split(' ');
      check(title.length,'Video memerlukan judul');
      blocks.push('<video controls preload="none" aria-label="'+esc(title.join(' '))+'" src="'+prefix+asset(file,/\.mp4$/)+'"><track default kind="captions" srclang="id" src="'+prefix+asset(track,/\.vtt$/)+'"></video>');
    } else if (line.startsWith('::chart ')) {
      const {title,source,values} = JSON.parse(line.slice(8));
      const numbers = Object.values(values), max = Math.max(...numbers);
      check(title && source && max>0 && numbers.every(n=>Number.isFinite(n)&&n>=0),'Data grafik');
      blocks.push('<figure class="chart"><strong>'+esc(title)+'</strong>'+Object.entries(values).map(([key,n])=>
        '<label>'+esc(key)+' <meter min="0" max="'+max+'" value="'+n+'"></meter> '+n+'</label>').join('')+'<figcaption>'+esc(source)+'</figcaption></figure>');
    } else {
      check(!/^(#|::|~~~)/.test(line),'Blok Markdown tidak dikenal: '+line);
      const linesOfText = take(/^(?!\s*$|## |> |\||!\[|::|### |- |\d+\. ).+/);
      check(linesOfText.length,'Blok kosong');
      blocks.push('<p>'+inline(linesOfText.join(' '))+'</p>');
      continue;
    }
    i++;
  }
  check(toc.length,'Artikel memerlukan H2');
  return {html:blocks.join('\n'), toc:toc.join(''), minutes:Math.max(1,Math.ceil(source.split(/\s+/).length/200))};
}
