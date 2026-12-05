#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createExecutionPlan, validateExecution } from '../lib/execution-contract.mjs';
import { validateDirectionCatalogue } from '../lib/visual-direction-lock.mjs';
import { ANTI_GENERIC_PATH } from '../lib/anti-generic-contract.mjs';
import { verifyAuditArtifacts } from '../lib/anti-generic-evidence.mjs';
import { artifactPaths, safeRelativePath } from '../lib/design-contract.mjs';
import { validateTypographyPlan } from '../lib/typography-engine.mjs';
import { inspectReferenceExecution } from '../lib/reference-execution.mjs';
import { validateOrchestration } from '../lib/plugin-orchestration.mjs';
const [command,file,...args]=process.argv.slice(2);
const help='Usage: execution-gate.mjs catalog | init FILE | check FILE [--stage plan|release]';
const git=(root,...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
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
 else if(command==='check'&&file&&(!args.length||(args.length===2&&args[0]==='--stage'&&['plan','release'].includes(args[1])))){
   const stage=args[1]||'plan', absolute=fs.realpathSync(file);
   const root=fs.realpathSync(path.dirname(absolute));
   if(fs.statSync(absolute).size>1024*1024)throw new Error('Execution record exceeds 1 MiB');
   const data=JSON.parse(fs.readFileSync(absolute,'utf8'));
   let design=null,designPath=null;
   if(data?.task?.type==='new-design'&&typeof data.visual?.designContract==='string'&&data.visual.designContract){
     designPath=inside(root,data.visual.designContract);
     design=JSON.parse(fs.readFileSync(designPath,'utf8'));
   }
   let antiGeneric=null;
   if(stage==='release'&&Array.isArray(data?.qa?.checks)&&data.qa.checks.some(c=>c?.id==='anti-generic'&&c.status==='pass'&&c.evidence===ANTI_GENERIC_PATH)){
     const auditPath=inside(root,ANTI_GENERIC_PATH);
     if(fs.statSync(auditPath).size>1024*1024)throw new Error('Anti-generic report exceeds 1 MiB');
     antiGeneric=JSON.parse(fs.readFileSync(auditPath,'utf8'));
   }
   const issues=validateExecution(data,{stage,design,antiGeneric});
   const routingRegistry=JSON.parse(fs.readFileSync(new URL('../data/plugin-routes.json',import.meta.url),'utf8'));
   issues.push(...validateOrchestration(data,routingRegistry));
   if(data?.task?.type==='new-design'){
     const typeCatalogue=JSON.parse(fs.readFileSync(new URL('../data/typography-grammars.json',import.meta.url),'utf8'));
     issues.push(...validateTypographyPlan(design?.typography?.grammarPlan,{catalogue:typeCatalogue,typography:design?.typography}));
   }
   const referenceReview=inspectReferenceExecution(root,data,{stage});
   issues.push(...referenceReview.issues);
   if(issues.length){console.error(JSON.stringify({stage,status:'incomplete',issues},null,2));process.exitCode=1;}
   else{
     if(stage==='release'){
       if(fs.realpathSync(git(root,'rev-parse','--show-toplevel'))!==root)throw new Error('Execution record must live at client repository root');
       const reviewed=data.qa.commit,base=data.project.baseCommit;
       if(git(root,'rev-parse',reviewed+'^{commit}')!==reviewed||git(root,'rev-parse',base+'^{commit}')!==base)throw new Error('Pinned commits unavailable');
       git(root,'merge-base','--is-ancestor',base,reviewed);
       const evidence=new Set([...data.qa.checks.filter(c=>c.status==='pass').map(c=>c.evidence),...referenceReview.artifacts]);
       if(antiGeneric){verifyAuditArtifacts(root,antiGeneric);for(const s of antiGeneric.screenshots)evidence.add(s.path);}
       // Full-design QA can reuse existing declared screenshots/reports; do not exempt type specs or runtime source.
       if(designPath){
         const designRelative=path.relative(root,designPath).split(path.sep).join('/');
         evidence.add(designRelative);
         for(const p of artifactPaths(design,'release'))if(safeRelativePath(p)&&p.startsWith('qa/')&&/\.(md|txt|log|json|png|jpe?g|webp|pdf)$/i.test(p))evidence.add(p);
       }
       for(const p of evidence)inside(root,p);
       const recordPath=path.relative(root,absolute).split(path.sep).join('/');
       const exempt=p=>p===recordPath||evidence.has(p);
       const dirty=[...git(root,'diff','--name-only','-z',reviewed).split('\0'),...git(root,'ls-files','--others','--exclude-standard','-z').split('\0')].filter(p=>p&&!exempt(p));
       if(dirty.length)throw new Error('Changes since reviewed commit: '+dirty.join(', '));
       const changed=git(root,'diff','--name-only','-z',base,reviewed).split('\0').filter(p=>p&&!exempt(p));
       const outside=changed.filter(p=>!data.task.paths.some(s=>s.endsWith('/')?p.startsWith(s):p===s));
       if(outside.length)throw new Error('Out-of-scope reviewed changes: '+outside.join(', '));
     }
     if(designPath){
       const options=[fileURLToPath(new URL('./design-gate.mjs',import.meta.url)),'check',designPath,'--root',root,'--stage',stage==='release'?'release':'design'];
       if(stage==='release')options.push('--commit',data.qa.commit,'--execution-record',absolute);
       const result=spawnSync(process.execPath,options,{stdio:'inherit'});
       if(result.error||result.status!==0)throw new Error('Client design gate did not pass');
     }
     console.log(JSON.stringify({stage,status:'complete',scope:'Recorded evidence, scope and source checks only; no independent artistic, accessibility or production certification'},null,2));
   }
 }else{throw new Error(help);}
}catch(e){console.error('Execution Gate: '+e.message);process.exitCode=2;}
