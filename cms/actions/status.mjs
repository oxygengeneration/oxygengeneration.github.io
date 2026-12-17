import {sql,requireThat as guard} from '../auth.mjs';
const repo='https://api.github.com/repos/oxygengeneration/oxygengeneration.github.io/actions/runs/';
export async function history(env,s,slug){
  guard(s.role==='admin');
  const rows=(await sql(env,'SELECT ticket,revision,started,state,run FROM releases WHERE slug=? ORDER BY started DESC LIMIT 20',slug).all()).results;
  const job=rows[0];
  if(job&&['queued','running'].includes(job.state)){
    let state=job.state;
    if(job.run){
      const res=await fetch(repo+job.run,{redirect:'manual',headers:{'User-Agent':'OxyGen-Studio',Authorization:'Bearer '+env.ACTIONS_DISPATCH_TOKEN}});
      guard(res.ok,503,'Status GitHub belum tersedia. Periksa token dan kuota.');
      const run=await res.json();
      guard(run.path==='.github/workflows/oxygen-publish.yml'&&run.head_branch==='main'&&run.event==='workflow_dispatch'&&run.display_title==='OxyGen '+job.ticket);
      // The final mandatory workflow step compares deployed bytes with Git.
      if(run.status==='completed')state=run.conclusion==='success'?'published':'failed';
    }else if(Date.now()-job.started>900000)state='failed';
    if(job.state!==state){
      await sql(env,'UPDATE releases SET state=? WHERE ticket=? AND state=?',state,job.ticket,job.state).run();
      job.state=state;
    }
  }
  return rows;
}
