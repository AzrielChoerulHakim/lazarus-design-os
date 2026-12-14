// Pure execution-record validator. Evidence is checked separately by the CLI.
import { DIRECTION_IDS } from './visual-direction-lock.mjs';
import { ANTI_GENERIC_PATH, validateAntiGeneric } from './anti-generic-contract.mjs';
import { validateMobileReview } from './mobile-integrity-contract.mjs';
import { createAgencyRecord } from './agency-contract.mjs';
import { createEngineeringRecord } from './engineering-contract.mjs';
const TYPES = ["new-design","visual-revision","feature","bugfix","maintenance"];
const SURFACES = ["ui","motion","backend","data","deployment","tooling","docs"];
export function createExecutionPlan(){
 return {schemaVersion:1,orchestrationVersion:1,agency:createAgencyRecord(),engineering:createEngineeringRecord(),project:{repository:"",baseCommit:"",osRevision:""},task:{type:"",objective:"",surfaces:[],paths:[],preserve:[],acceptance:[]},visual:{directionId:"",existingIdentity:"",priorDirectionId:"",rationale:"",changeAuthorization:"",designContract:"",conceptMap:[]},skills:[],delivery:{mode:"",authorization:""},qa:{commit:"",environment:"",checks:[],limitations:[]}};
}
export function requiredChecks(record){
 const s=record?.task?.surfaces||[], t=record?.task?.type;
 const checks=["scope-diff","project-checks","acceptance-review"];
 if(["feature","bugfix","new-design"].includes(t)||s.some(x=>["ui","motion","backend","data","tooling"].includes(x)))checks.push("focused-regression");
 if(s.some(x=>["ui","motion"].includes(x))||["new-design","visual-revision"].includes(t))checks.push("rendered-desktop-mobile","accessibility","anti-generic","core-flow");
 if(s.includes("motion"))checks.push("motion-fallback");
 if(s.some(x=>["backend","data"].includes(x)))checks.push("security-data","core-flow");
 if(s.includes("deployment"))checks.push("deployment-smoke");
 return [...new Set(checks)];
}
export function validateExecution(record,{stage="plan",design=null,antiGeneric=null,predeploy=false}={}){
 const directionIds=DIRECTION_IDS;
 const errors=[], add=(code,field,message)=>errors.push({code,field,message});
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const txt=x=>typeof x==="string"&&x.trim().length>0;
 const sha=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
 const arr=x=>Array.isArray(x);
 const strings=x=>arr(x)&&x.length>0&&x.every(txt)&&new Set(x).size===x.length;
 const relative=x=>txt(x)&&!x.startsWith("/")&&!x.includes("\\")&&!x.includes(":")&&!x.split("/").some((p,i,a)=>p===".."||p==="."||(!p&&i!==a.length-1));
 if(!["plan","release"].includes(stage)){add("stage","","Use plan or release");return errors;}
 if(!obj(record)||record.schemaVersion!==1){add("schema","","Expected execution schemaVersion 1");return errors;}
 const {project,task,visual,skills,delivery,qa}=record;
 if(![project,task,visual,delivery,qa].every(obj)||!arr(skills)){add("shape","","Missing required record objects or skills array");return errors;}
 if(!txt(project.repository)||!/^[\w.-]+\/[\w.-]+$/.test(project.repository))add("repository","project.repository","Use owner/repository");
 for(const k of ["baseCommit","osRevision"])if(!sha(project[k]))add("pin",`project.${k}`,"Use a full lowercase commit SHA");
 if(!TYPES.includes(task.type))add("task-type","task.type","Choose a supported task type");
 if(!txt(task.objective))add("objective","task.objective","State the requested outcome");
 if(!strings(task.surfaces)||task.surfaces.some(x=>!SURFACES.includes(x)))add("surfaces","task.surfaces","Declare affected surfaces");
 if(!strings(task.paths)||task.paths.some(x=>!relative(x)))add("scope-paths","task.paths","Declare exact relative paths or directory prefixes ending in /");
 for(const k of ["preserve","acceptance"])if(!strings(task[k]))add("scope",`task.${k}`,"Record nonempty, unique concrete entries");
 if(!["direct-main","branch","local"].includes(delivery.mode))add("delivery","delivery.mode","Declare delivery mode");
 if(delivery.mode==="direct-main"&&!txt(delivery.authorization))add("authorization","delivery.authorization","Record explicit user authorization for direct main");
 const ui=["new-design","visual-revision"].includes(task.type)||(arr(task.surfaces)&&task.surfaces.some(x=>["ui","motion"].includes(x)));
 if(ui){
   const allowed=directionIds.includes(visual.directionId), legacy=visual.directionId==="existing"&&task.type!=="new-design"&&txt(visual.existingIdentity);
   if(!allowed&&!legacy)add("direction","visual.directionId","Select one locked direction; existing identity is allowed only for maintenance of an existing site");
   if(!txt(visual.rationale))add("direction-rationale","visual.rationale","Explain the client/task fit");
   if(task.type!=="new-design"||txt(visual.priorDirectionId)){
     if(!directionIds.includes(visual.priorDirectionId)&&visual.priorDirectionId!=="existing")add("prior-direction","visual.priorDirectionId","Record the current direction, or existing for an established identity");
     if(visual.priorDirectionId==="existing"&&!txt(visual.existingIdentity))add("existing-identity","visual.existingIdentity","Describe the observed established identity");
     if(visual.priorDirectionId!==visual.directionId&&!txt(visual.changeAuthorization))add("direction-change","visual.changeAuthorization","Changing established direction requires explicit authorization");
     if(directionIds.includes(visual.priorDirectionId)&&visual.directionId==="existing")add("direction","visual.directionId","Do not replace a known locked family with the legacy identity marker");
   }
 }
 if(task.type==="new-design"){
   if(!arr(task.surfaces)||!task.surfaces.includes("ui"))add("new-design-ui","task.surfaces","New design must include UI");
   if(!relative(visual.designContract)||visual.designContract.endsWith("/"))add("design-contract","visual.designContract","Link the completed client design contract");
   const map=visual.conceptMap;
   if(!arr(map)||!map.length||map.some(x=>!obj(x)||!txt(x.conceptId)||!directionIds.includes(x.directionId)||!txt(x.reason))||new Set(map.map(x=>x.conceptId)).size!==map.length)add("concept-map","visual.conceptMap","Map the selected client concept to an approved direction; additional mappings are optional and concept IDs must be unique");
   else if(!obj(design)||!arr(design.concepts)||map.some(x=>!design.concepts.some(c=>c?.id===x.conceptId))||!design.concepts.some(c=>c?.id===design.selection?.conceptId)||map.find(x=>x.conceptId===design.selection?.conceptId)?.directionId!==visual.directionId)add("concept-selection","visual.conceptMap","Map must refer to actual client concepts and agree with the selected direction");
 }
 if(skills.length===0)add("skills","skills","Record at least the core SOP route");
 else{
   const roles=new Set();
   for(const [i,s] of skills.entries()){
     if(!obj(s)||!txt(s.name)||!txt(s.role)||!["loaded","manual","unavailable"].includes(s.status)||!txt(s.reason)){add("skill",`skills.${i}`,"Record name, role, status and rationale");continue;}
     if(s.status!=="unavailable"){if(roles.has(s.role))add("duplicate-role",`skills.${i}.role`,"Use one active skill per role; do not duplicate execution");roles.add(s.role);}
   }
   if(!skills.some(s=>s?.name==="lazarus-execution"&&["loaded","manual"].includes(s.status)))add("core-skill","skills","Load or manually follow Lazarus execution SOP");
 }
 if(stage==="release"){
   if(ui||(arr(qa.checks)&&qa.checks.some(c=>c?.id==="anti-generic"&&c.status==="pass"))){
     if(!arr(qa.checks)||!qa.checks.some(c=>c?.id==="anti-generic"&&c.status==="pass"&&c.evidence===ANTI_GENERIC_PATH))add("audit-report","qa.checks","Anti-generic pass must reference "+ANTI_GENERIC_PATH);
     for(const issue of validateAntiGeneric(antiGeneric,{expectedProject:project.repository,expectedCommit:qa.commit,full:task.type==="new-design"}))add(issue.code,"antiGeneric."+issue.field,issue.message);
     if(ui)for(const issue of validateMobileReview(antiGeneric,{design:task.type==="new-design"?design:null}))add(issue.code,"antiGeneric."+issue.field,issue.message);
   }
   if(!sha(qa.commit))add("qa-commit","qa.commit","Pin the exact reviewed source commit");
   if(!txt(qa.environment))add("qa-environment","qa.environment","Record actual execution environment");
   if(!arr(qa.limitations)||qa.limitations.some(x=>!txt(x)))add("limitations","qa.limitations","List known untested conditions (empty only if none)");
   if(!arr(qa.checks))add("checks","qa.checks","Record evidence checks");
   else{
     const seen=new Set();
     for(const [i,c] of qa.checks.entries()){
       if(!obj(c)||!txt(c.id)||!["pass","fail","not-tested"].includes(c.status)||!txt(c.notes)){add("check",`qa.checks.${i}`,"Record ID, actual status and observed notes");continue;}
       if(seen.has(c.id))add("duplicate-check",`qa.checks.${i}`,"Do not duplicate checks");seen.add(c.id);
       if(c.status==="pass"&&(!relative(c.evidence)||!c.evidence.startsWith("qa/")||!/\.(md|txt|log|json|png|jpe?g|webp)$/i.test(c.evidence)))add("evidence",`qa.checks.${i}.evidence`,"Use a real report/screenshot under qa/");
       if(c.status==="fail")add("failed-check",`qa.checks.${i}`,"Resolve observed failures");
     }
     if(arr(task.surfaces))for(const id of requiredChecks(record).filter(id=>!(predeploy&&id==="deployment-smoke")))if(!qa.checks.some(c=>c?.id===id&&c.status==="pass"))add("required-check","qa.checks",`${id} must pass with real evidence`);
   }
 }
 return errors;
}
