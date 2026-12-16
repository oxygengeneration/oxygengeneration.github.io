(() => {
  const form = document.querySelector('#rp-filters');
  if(!form){
    const button=document.querySelector('#share');
    button.hidden=false;
    button.onclick=async()=>{
      const url=location.href.split('#')[0];
      try{
        if(navigator.share)return await navigator.share({title:document.title,url});
        await navigator.clipboard.writeText(url);
        document.querySelector('#shared').textContent='Tautan disalin.';
      }catch(e){if(e.name!=='AbortError')document.querySelector('#shared').textContent=url}
    };
    return;
  }
  const papers = [...document.querySelectorAll('#rp-results article')];
  const {q, year, topic} = form.elements;
  function filter(){
    const terms = q.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for(const paper of papers){
      const data = paper.dataset;
      const text = (paper.textContent+' '+data.keywords).toLowerCase();
      paper.hidden = !!((year.value && year.value !== data.year) ||
        (topic.value && topic.value !== data.topic) || terms.some(word => !text.includes(word)));
      if(!paper.hidden) count++;
    }
    document.querySelector('#rp-count').textContent = count+' dari '+papers.length+(demo?' contoh':' publikasi');
    document.querySelector('#rp-empty').hidden = !papers.length || !!count;
  }
  form.onsubmit = event => event.preventDefault();
  form.oninput = filter;
  form.onreset = () => requestAnimationFrame(filter);
  const demo=year.options.length===1;
  year.disabled=demo;
  const panel=document.createElement('details');
  panel.innerHTML='<summary>Pencarian dan filter</summary>';
  form.before(panel);
  panel.append(form,document.querySelector('#rp-count'));
  panel.open=!demo;
  document.querySelector('#rp-search').onclick=()=>{panel.open=true;form.elements.q.focus()};
  form.hidden = false;
  filter();
})();
