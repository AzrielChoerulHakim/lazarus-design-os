// Agent-first bridge. Reference selection is optional; a new design must record the decision.
import fs from 'node:fs';
import path from 'node:path';
import { loadRegistry, validatePlan } from './reference-engineering.mjs';
import { loadScrollRegistry, validateScrollPlan } from './scroll-director.mjs';
export const REFERENCE_PLAN='reference-engineering-plan.json';
export const SCROLL_PLAN='scroll-plan.json';
const safeQA=p=>typeof p==='string'&&p.startsWith('qa/')&&!/[\\:\x00-\x1f\x7f]/.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..')&&/\.(md|txt|log|json|png|jpe?g|webp|pdf)$/i.test(p);
function readPlan(root,name){
 const target=path.join(root,name);
 let info;try{info=fs.lstatSync(target);}catch(e){if(e.code==='ENOENT')return null;throw e;}
 if(!info.isFile()||info.size>1024*1024||fs.realpathSync(target)!==target)throw Error('Unsafe or oversized '+name);
 const data=JSON.parse(fs.readFileSync(target,'utf8'));
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid '+name);
 return data;
}
export function inspectReferenceExecution(root,record,{stage='plan'}={}){
 const issues=[],artifacts=new Set();
 const add=(code,message)=>issues.push({code,field:'reference',message});
 const task=record?.task,visual=['new-design','visual-revision'].includes(task?.type)||Array.isArray(task?.surfaces)&&task.surfaces.some(s=>['ui','motion'].includes(s));
 if(!visual)return {issues,artifacts:[]};
 const base=fs.realpathSync(root),reference=readPlan(base,REFERENCE_PLAN),scroll=readPlan(base,SCROLL_PLAN);
 if(!reference&&(task.type==='new-design'||task.surfaces?.includes('motion')))add('reference-plan','Record '+REFERENCE_PLAN+' (zero selections allowed) for full designs and motion changes');
 if(reference){
  const result=validatePlan(reference,loadRegistry(),{stage:stage==='release'?'release':'decision',root:base,expectedCommit:stage==='release'?record?.qa?.commit:null});
  for(const f of result.findings.filter(f=>f.severity==='error'))add('reference-gate',f.message);
  if(stage==='release'&&result.complete){
   artifacts.add(REFERENCE_PLAN);
   for(const c of reference.qa.checks){
    const p=c.evidencePath;
    if(!safeQA(p)||fs.realpathSync(path.join(base,p))!==path.join(base,p))add('reference-evidence','Use non-aliased QA evidence under qa/: '+p);
    else artifacts.add(p);
   }
  }
 }
 if(!scroll&&(task.type==='new-design'||task.surfaces?.includes('motion')))add('scroll-plan','Record '+SCROLL_PLAN+' (zero selections allowed) for full designs and motion changes');
 if(scroll){
  if(!Array.isArray(scroll.selections))add('reference-budget','Invalid scroll selections');
  const result=validateScrollPlan(scroll,loadScrollRegistry(),{stage:stage==='release'?'release':'decision',root:base,expectedCommit:stage==='release'?record?.qa?.commit:null,referencePlan:reference||{selections:[]}});
  for(const f of result.findings.filter(f=>f.severity==='error'))add('scroll-gate',f.message);
  if(stage==='release'&&result.complete){
   artifacts.add(SCROLL_PLAN);
   for(const c of scroll.qa.checks){const p=c.evidencePath;if(!safeQA(p)||fs.realpathSync(path.join(base,p))!==path.join(base,p))add('scroll-evidence','Use non-aliased QA evidence under qa/: '+p);else artifacts.add(p);}
  }
 }
 return {issues,artifacts:[...artifacts]};
}
