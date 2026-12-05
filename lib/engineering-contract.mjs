// Documentary engineering contract: records observed commands and release decisions; never executes commands from JSON.
const text=x=>typeof x==='string'&&x.trim().length>0;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const arr=x=>Array.isArray(x)?x:[];
export function createEngineeringRecord(){return {version:1,risks:[],rollback:{sourceCommit:'',procedure:'',trigger:'',dataRecovery:''},regression:{mode:'',reason:'',evidence:''},commands:[],security:{notes:'',evidence:''},deployment:null};}
const proof=x=>typeof x==='string'&&x.startsWith('qa/')&&!/[\\:\x00-\x1f\x7f]/.test(x)&&x.split('/').every(p=>p&&p!=='.'&&p!=='..')&&/\.(md|txt|log|json)$/i.test(x);
export function validateEngineering(record,{stage='plan'}={}){
 const issues=[],artifacts=new Set(),add=(code,field,message)=>issues.push({code,field:'engineering.'+field,message});
 const e=record?.engineering,t=record?.task,s=arr(t?.surfaces),release=['release','predeploy'].includes(stage),predeploy=stage==='predeploy';
 if(!obj(e)||e.version!==1){add('engineering-record','','Complete engineering version 1');return {issues,artifacts:[]};}
 if(!Array.isArray(e.risks)||!e.risks.length||e.risks.some(r=>!obj(r)||!text(r.risk)||!text(r.mitigation)))add('engineering-risk','risks','Record concrete risk and mitigation, even for maintenance');
 const rb=e.rollback;
 if(!obj(rb)||rb.sourceCommit!==record?.project?.baseCommit||!text(rb.procedure)||!text(rb.trigger)||!text(rb.dataRecovery))add('engineering-rollback','rollback','Record baseline SHA, recovery procedure, rollback trigger and data recovery or reason not applicable');
 const behavior=['feature','bugfix','new-design'].includes(t?.type)||s.some(x=>['backend','data','motion','tooling'].includes(x));
 const regression=e.regression;
 if(!obj(regression)||!['red-green','existing-regression','manual-observation','not-applicable'].includes(regression.mode)||!text(regression.reason)||behavior&&regression.mode==='not-applicable')add('engineering-regression','regression','Record scoped regression strategy; behavior changes cannot be N/A');
 const addProof=(p,field)=>{if(!proof(p))add('engineering-evidence',field,'Use a real QA log/report under qa/');else artifacts.add(p);};
 if(release){
  if(obj(regression)&&regression.mode!=='not-applicable')addProof(regression.evidence,'regression.evidence');
  if(!Array.isArray(e.commands)||!e.commands.length)add('engineering-command','commands','Record actual checks and outcomes at reviewed source');
  const seen=new Set();
  for(const [i,c] of arr(e.commands).entries()){
   const field='commands.'+i;
   if(!obj(c)||!text(c.command)||!text(c.environment)||(c.outcome==='pass'?c.commit!==record.qa?.commit:typeof c.commit!=='string'||! /^[a-f0-9]{40}$/.test(c.commit))||!Number.isInteger(c.exitCode)||!['pass','expected-failure'].includes(c.outcome)||c.outcome==='pass'&&c.exitCode!==0||c.outcome==='expected-failure'&&(c.exitCode===0||!text(c.reason))){add('engineering-command',field,'Record command, environment, reviewed SHA, observed exit code and outcome');continue;}
   if(seen.has(c.command+'\0'+c.outcome))add('engineering-command',field,'Duplicate command/outcome');seen.add(c.command+'\0'+c.outcome);
   addProof(c.evidence,field+'.evidence');
  }
  if(!arr(e.commands).some(c=>c?.outcome==='pass'&&c.exitCode===0))add('engineering-command','commands','At least one actual successful project check is required');
  if(regression?.mode==='red-green'&&!arr(e.commands).some(c=>c?.outcome==='expected-failure'))add('engineering-regression','commands','Red-green requires documented expected failing reproduction');
  if(!obj(e.security)||!text(e.security.notes))add('engineering-security','security','Record security, secrets, dependencies and data review, including scope limits');
  else addProof(e.security.evidence,'security.evidence');
 }
 if(s.includes('deployment')){
  const d=e.deployment;
  if(!obj(d)||!text(d.target)||!text(d.authorization)||!text(d.rollbackTarget)||!text(d.smokePlan))add('engineering-deployment','deployment','Record authorized target, prior deployment/recovery target and smoke plan');
  else if(release&&!predeploy){if(d.sourceCommit!==record.qa?.commit||d.status!=='verified'||!text(d.deploymentId)||!text(d.observation))add('engineering-deployment','deployment','Actual deployment ID, matching source and verified smoke result required; plan alone is not deployed');addProof(d.evidence,'deployment.evidence');}
  if(obj(d)&&!arr(record.skills).some(r=>r?.role==='deployment'&&['loaded','manual'].includes(r.status)&&arr(r.actions).some(a=>a?.kind==='deploy'&&a.target===d.target&&text(a.authorization))))add('engineering-deployment','deployment','Deployment target must match an authorized active deployment route');
 }else if(e.deployment!==null||predeploy)add('engineering-deployment','deployment','Do not record deployment outside declared scope');
 return {issues,artifacts:[...artifacts]};
}
