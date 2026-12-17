export const origin='https://oxygengeneration.github.io/';
export function validateSEO(meta){
  const canonical=origin+'insights/'+meta.slug+'.html';
  const fail=message=>{throw Object.assign(Error(message),{status:400})};
  if(meta.canonical && meta.canonical!==canonical)fail('Canonical harus sama dengan URL artikel');
  for(const [key,max] of [['seoTitle',90],['metaDescription',200]]){
    const value=meta[key];
    if(value===undefined||value==='')continue;
    if(typeof value!=='string'||!value.trim()||value.length>max||/[<>\u0000-\u001f]/.test(value))
      fail(key+' harus berupa teks satu baris hingga '+max+' karakter');
  }
  return canonical;
}
export function trail(pages){
  const items=[['Beranda',origin],...pages];
  const value={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
  return '<script type="application/ld+json">'+JSON.stringify(value).replaceAll('<','\\u003c')+'</script>';
}
