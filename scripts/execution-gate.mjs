#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createExecutionPlan, validateExecution } from '../lib/execution-contract.mjs';
import { validateDirectionCatalogue } from '../lib/visual-direction-lock.mjs';
import { ANTI_GENERIC_PATH } from '../lib/anti-generic-contract.mjs';
import { verifyAuditArtifacts } from '../lib/anti-generic-evidence.mjs';
import { artifactPaths } from '../lib/design-contract.mjs';
import { validateTypographyPlan } from '../lib/typography-engine.mjs';
import { inspectReferenceExecution } from '../lib/reference-execution.mjs';
import { validateAgency } from '../lib/agency-contract.mjs';
import { requiredRoles, validateOrchestration } from '../lib/plugin-orchestration.mjs';
import { verifyReleaseSource, verifiedArtifact, safeQAPath, git as checkedGit } from '../lib/release-source.mjs';
import { validateEngineering } from '../lib/engineering-contract.mjs';
const [command,file,...args]=process.argv.slice(2);
const help='Usage: execution-gate.mjs catalog | init FILE | check FILE [--stage plan|predeploy|release]';
function inside(root,relative){
 const p=fs.realpathSync(path.resolve(root,relative));
 if(!p.startsWith(root+path.sep)||!fs.statSync(p).isFile()||fs.statSync(p).size===0)throw new Error('Missing, empty or unsafe artifact: '+relative);
 return p;
}
try{
 const catalogue=JSON.parse(fs.readFileSync(new URL('../data/visual-directions.json',import.meta.url),'utf8'));
 const catalogueErrors=validateDirectionCatalogue(catalogue);
 if(catalogueErrors.length)throw new Error('Invalid locked catalogue: '+catalogueErrors.join('; '));
 if(!command||command==='--help'){console.log(help);}
 else if(command==='catalog'&&!file){console.log(JSON.stringify(catalogue,null,2));}
 else if(command==='init'&&file&&!args.length){fs.writeFileSync(file,JSON.stringify(createExecutionPlan(),null,2)+'\n',{flag:'wx'});console.log('Created '+file);}
 else if(command==='check'&&file&&(!args.length||(args.length===2&&args[0]==='--stage'&&['plan','predeploy','release'].includes(args[1])))){
   const stage=args[1]||'plan', absolute=fs.realpathSync(file),predeploy=stage==='predeploy',release=stage!=='plan',validationStage=release?'release':'plan';
   const root=fs.realpathSync(path.dirname(absolute));
   if(path.basename(absolute)!=='execution-plan.json'||path.resolve(file)!==absolute)throw new Error('Use canonical non-aliased root execution-plan.json');
   if(fs.realpathSync(checkedGit(root,'rev-parse','--show-toplevel').trim())!==root)throw new Error('Execution record must live at client repository root');
   if(fs.statSync(absolute).size>1024*1024)throw new Error('Execution record exceeds 1 MiB');
   const data=JSON.parse(fs.readFileSync(absolute,'utf8'));
   const osRoot=fs.realpathSync(fileURLToPath(new URL('../',import.meta.url)));
   if(fs.realpathSync(checkedGit(osRoot,'rev-parse','--show-toplevel').trim())!==osRoot||checkedGit(osRoot,'rev-parse','HEAD').trim()!==data?.project?.osRevision)throw new Error('OS revision does not match actual Design OS checkout');
   let design=null,designPath=null;
   if(data?.task?.type==='new-design'&&typeof data.visual?.designContract==='string'&&data.visual.designContract){
     if(data.visual.designContract!=='design-contract.json')throw new Error('Use canonical root design-contract.json for official execution');
     designPath=verifiedArtifact(root,data.visual.designContract);
     if(fs.statSync(designPath).size>1024*1024)throw new Error('Design contract exceeds 1 MiB');
     design=JSON.parse(fs.readFileSync(designPath,'utf8'));
   }
   let antiGeneric=null;
   if(release&&Array.isArray(data?.qa?.checks)&&data.qa.checks.some(c=>c?.id==='anti-generic'&&c.status==='pass'&&c.evidence===ANTI_GENERIC_PATH)){
     const auditPath=inside(root,ANTI_GENERIC_PATH);
     if(fs.statSync(auditPath).size>1024*1024)throw new Error('Anti-generic report exceeds 1 MiB');
     antiGeneric=JSON.parse(fs.readFileSync(auditPath,'utf8'));
   }
   const issues=validateExecution(data,{stage:validationStage,design,antiGeneric,predeploy});
   const routingRegistry=JSON.parse(fs.readFileSync(new URL('../data/plugin-routes.json',import.meta.url),'utf8'));
   issues.push(...validateOrchestration(data,routingRegistry));
   const agentRegistry=JSON.parse(fs.readFileSync(new URL('../data/agent-registry.json',import.meta.url),'utf8'));
   issues.push(...validateAgency(data,agentRegistry,routingRegistry,{stage:validationStage,required:requiredRoles(data)}));
   const engineering=validateEngineering(data,{stage});
   issues.push(...engineering.issues);
   if(data?.task?.type==='new-design'){
     const typeCatalogue=JSON.parse(fs.readFileSync(new URL('../data/typography-grammars.json',import.meta.url),'utf8'));
     issues.push(...validateTypographyPlan(design?.typography?.grammarPlan,{catalogue:typeCatalogue,typography:design?.typography}));
   }
   const referenceReview=inspectReferenceExecution(root,data,{stage:validationStage});
   issues.push(...referenceReview.issues);
   if(issues.length){console.error(JSON.stringify({stage,status:'incomplete',issues},null,2));process.exitCode=1;}
   else{
     if(release){
       const evidence=new Set(['execution-plan.json',...data.qa.checks.filter(c=>c.status==='pass').map(c=>c.evidence),...referenceReview.artifacts,...engineering.artifacts]);
       if(antiGeneric){verifyAuditArtifacts(root,antiGeneric);for(const s of antiGeneric.screenshots)evidence.add(s.path);}
       if(designPath){
         evidence.add('design-contract.json');
         for(const p of artifactPaths(design,'release'))if(safeQAPath(p))evidence.add(p);
       }
       verifyReleaseSource(root,data,evidence);

     }
     if(designPath){
       const options=[fileURLToPath(new URL('./design-gate.mjs',import.meta.url)),'check',designPath,'--root',root,'--stage',release?'release':'design'];
       if(release)options.push('--commit',data.qa.commit,'--execution-record',absolute);
       if(predeploy)options.push('--predeploy');
       const result=spawnSync(process.execPath,options,{stdio:'inherit'});
       if(result.error||result.status!==0)throw new Error('Client design gate did not pass');
     }
     console.log(JSON.stringify({stage,status:'complete',scope:predeploy?'Predeployment source/evidence checks only; not deployed or production-verified':'Recorded evidence, scope and source checks only; no independent artistic, accessibility or production certification'},null,2));
   }
 }else{throw new Error(help);}
}catch(e){console.error('Execution Gate: '+e.message);process.exitCode=2;}
