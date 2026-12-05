// Structured editorial evidence gate. Completeness is not a measure of artistic merit.
import { createMobileReview } from './mobile-integrity-contract.mjs';
export const ANTI_GENERIC_PATH='qa/anti-generic.json';
export const ANTI_GENERIC_DIMENSIONS=Object.freeze(["identity","structure","palette","purpose-noise","typography","svg-illustration","asset-rights","motion","cohesion","usability","voice","mobile"]);
const text=x=>typeof x==='string'&&x.trim().length>0;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
export const safeAuditScreenshot=x=>typeof x==='string'&&x.startsWith('qa/')&&!/[\\:\x00-\x1f\x7f]/.test(x)&&x.split('/').every(p=>p&&p!=='.'&&p!=='..')&&/\.(png|jpe?g|webp)$/i.test(x);
export function createAntiGenericReport(){return {"schemaVersion":1,"project":"","commit":"","scope":"","reviewer":"","environment":"","comparison":{"status":"not-tested","notes":""},"screenshots":[],"mobile":createMobileReview(),"dimensions":ANTI_GENERIC_DIMENSIONS.map(id=>({id,status:'not-tested',element:'',observation:'',rationale:'',action:'',screenshots:[]}))};}
export function validateAntiGeneric(report,{expectedProject,expectedCommit,full=false}={}){
 const issues=[],add=(code,field,message)=>issues.push({code,field,message});
 if(!object(report)||report.schemaVersion!==1){add('audit-report','antiGeneric','Provide a structured anti-generic report (schemaVersion 1)');return issues;}
 if(!text(report.project)||!/^[\w.-]+\/[\w.-]+$/.test(report.project)||(expectedProject!==undefined&&report.project!==expectedProject))add('audit-project','project','Report must identify the reviewed repository');
 if(!sha(report.commit)||(expectedCommit!==undefined&&report.commit!==expectedCommit))add('audit-commit','commit','Report must match the exact reviewed source commit');
 for(const key of ['scope','reviewer','environment'])if(!text(report[key]))add('audit-observation',key,'Record the actual '+key);
 if(!object(report.comparison)||!['observed','unavailable'].includes(report.comparison.status)||!text(report.comparison.notes))add('audit-comparison','comparison','Compare previous work if available; otherwise record why it is unavailable');
 const paths=new Set(),captures=[];
 if(!Array.isArray(report.screenshots)||report.screenshots.length>500)add('audit-screenshot','screenshots','Provide at most 500 actual screenshot records');
 else for(const [i,s] of report.screenshots.entries()){
  if(!object(s)||!safeAuditScreenshot(s.path)||!Number.isInteger(s.width)||s.width<=0||!Number.isInteger(s.height)||s.height<=0||!text(s.surface)||paths.has(s.path)){add('audit-screenshot','screenshots.'+i,'Use a unique QA screenshot path, viewport and actual surface');continue;}
  paths.add(s.path);captures.push(s);
 }
 for(const width of full?[320,390,640,768,1024,1440]:[320,390,1440])if(!captures.some(s=>s.width===width))add('audit-viewport','screenshots','Missing '+width+'px screenshot');
 if(!captures.some(s=>s.height<=500&&s.width>s.height))add('audit-viewport','screenshots','Missing short landscape screenshot');
 const seen=new Set();
 if(!Array.isArray(report.dimensions)||report.dimensions.length>ANTI_GENERIC_DIMENSIONS.length)add('audit-dimension','dimensions','Record each required dimension exactly once');
 else for(const [i,row] of report.dimensions.entries()){
  if(!object(row)||!ANTI_GENERIC_DIMENSIONS.includes(row.id)||seen.has(row.id)){add('audit-dimension','dimensions.'+i,'Unknown or duplicate dimension');continue;}
  seen.add(row.id);
  if(row.status!=='pass')add('audit-status','dimensions.'+row.id,'Resolve or test this dimension before release');
  for(const key of ['element','observation','rationale','action'])if(!text(row[key]))add('audit-observation','dimensions.'+row.id+'.'+key,'Record a concrete element, observed result, source/task rationale and disposition');
  if(!Array.isArray(row.screenshots)||!row.screenshots.length||row.screenshots.some(p=>!paths.has(p))||new Set(row.screenshots).size!==row.screenshots.length)add('audit-reference','dimensions.'+row.id,'Reference actual declared screenshots');
 }
 for(const id of ANTI_GENERIC_DIMENSIONS)if(!seen.has(id))add('audit-dimension','dimensions','Missing required dimension '+id);
 return issues;
}
