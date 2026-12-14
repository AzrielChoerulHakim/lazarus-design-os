import test from 'node:test';
import {attachMobileFixture} from './fixtures/mobile.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync,execFileSync } from 'node:child_process';
import { createExecutionPlan,requiredChecks } from '../lib/execution-contract.mjs';
import { createAntiGenericReport,ANTI_GENERIC_PATH } from '../lib/anti-generic-contract.mjs';
import { CHECKS,REVIEWS,VIEWPORTS,MOBILE_REVIEW_WIDTHS } from '../lib/design-contract.mjs';
import { exampleContract } from '../direction-room/example.mjs';
import { typographyFixture } from './fixtures/typography.mjs';
import { attachRoutingFixture } from './fixtures/orchestration.mjs';
import { createEngineeringRecord } from '../lib/engineering-contract.mjs';
import { createPlan, RELEASE_CHECKS } from '../lib/reference-engineering.mjs';
import { createScrollPlan, COMMON_CHECKS } from '../lib/scroll-director.mjs';

const cli=path.resolve(import.meta.dirname,'../scripts/execution-gate.mjs');
function fixture(t,full=false){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'lazarus-anti-generic-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a8n8AAAAASUVORK5CYII=','base64');
 const write=(p,content)=>{const target=path.join(root,p);fs.mkdirSync(path.dirname(target),{recursive:true});if(content===undefined)content=p.endsWith('.png')?png:'Synthetic test artifact, not real QA';fs.writeFileSync(target,Buffer.isBuffer(content)||typeof content==='string'?content:JSON.stringify(content));};
 const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 git('init');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');git('remote','add','origin','https://github.com/test/client.git');
 write('index.html','<h1>Base</h1>');git('add','.');git('commit','-m','Baseline');const baseCommit=git('rev-parse','HEAD');
 write('index.html','<h1>Changed fixture</h1>');
 let design=null;
 if(full){
  design=exampleContract();design.concepts=design.concepts.filter(c=>c.id===design.selection.conceptId);
  design.typography={spec:'proof/type.md',contentSource:'Synthetic fixture copy',specimens:['A','B','C'].map(id=>({id,path:'proof/'+id+'.html',content:'Same verified copy.'})),chosenId:'C',reason:'Fixture',fontRights:'System font fixture',fallback:'sans-serif'};
  design.typography.grammarPlan=typographyFixture(design.typography);
  design.voice.spec='proof/voice.md';design.mobile.spec='proof/mobile.md';
  for(const p of [design.typography.spec,...design.typography.specimens.map(s=>s.path),design.voice.spec,design.mobile.spec])write(p);
 }
 git('add','.');git('commit','-m','Reviewed source');const commit=git('rev-parse','HEAD');
 const record=createExecutionPlan();
 record.project={repository:'test/client',baseCommit,osRevision:execFileSync('git',['-C',path.resolve(import.meta.dirname,'..'),'rev-parse','HEAD'],{encoding:'utf8'}).trim()};
 record.task={type:full?'new-design':'bugfix',objective:'Fixture visual change',surfaces:['ui'],paths:['index.html',...(full?['proof/']:[])],preserve:['Fixture content'],acceptance:['Fixture outcome']};
 record.visual={...record.visual,directionId:'halfmile',priorDirectionId:full?'':'halfmile',rationale:'Fixture direction'};
 if(full){record.visual.designContract='design-contract.json';record.visual.conceptMap=[{conceptId:design.selection.conceptId,directionId:'halfmile',reason:'Fixture mapping'}];}
 record.delivery={mode:'branch',authorization:''};
 attachRoutingFixture(record);
 record.qa={commit,environment:'Fixture',limitations:[],checks:requiredChecks(record).map(id=>({id,status:'pass',notes:'Fixture only',evidence:id==='anti-generic'?ANTI_GENERIC_PATH:'qa/check.txt'}))};
 record.engineering={...createEngineeringRecord(),risks:[{risk:'Synthetic fixture risk',mitigation:'Synthetic mitigation'}],rollback:{sourceCommit:baseCommit,procedure:'Fixture revert',trigger:'Fixture regression',dataRecovery:'No data mutation'},regression:{mode:'existing-regression',reason:'Synthetic fixture regression',evidence:'qa/check.txt'},commands:[{command:'node --test fixture',environment:'Synthetic Node',commit,outcome:'pass',exitCode:0,evidence:'qa/check.txt'}],security:{notes:'Synthetic fixture security review',evidence:'qa/check.txt'}};
 const report=createAntiGenericReport();
 Object.assign(report,{project:record.project.repository,commit,scope:'Fixture',reviewer:'Fixture',environment:'Fixture',comparison:{status:'unavailable',notes:'Fixture has no previous work'}});
 report.screenshots=(full?VIEWPORTS:[320,390,1440]).map(width=>({width,height:900,surface:'/',path:'qa/shot-'+width+'.png'}));
 report.screenshots.push({width:844,height:390,surface:'/',path:'qa/short.png'});
 for(const row of report.dimensions)Object.assign(row,{status:'pass',element:row.id,observation:'Synthetic fixture',rationale:'Synthetic fixture',action:'Synthetic fixture',screenshots:[report.screenshots[0].path]});
 for(const shot of report.screenshots)write(shot.path);
 write('qa/check.txt');
 if(full){
  design.qa={commit,environment:'Fixture',mobileInspections:design.mobile.sections.flatMap((section,i)=>MOBILE_REVIEW_WIDTHS.map(width=>({section,width,path:'qa/section-'+i+'-'+width+'.png',status:'pass',notes:'Fixture only'}))),screenshots:report.screenshots.map(({width,height,path})=>({width,height,path})),checks:CHECKS.map(id=>({id,status:'pass',evidence:'qa/check.txt',notes:'Fixture only'})),reviews:REVIEWS.map(id=>({id,status:'pass',evidence:'qa/check.txt',notes:'Fixture only'})),independentReview:{status:'not-tested',notes:''}};
  for(const p of design.qa.mobileInspections.map(s=>s.path))write(p);
  write('design-contract.json',design);
 }
 attachMobileFixture(report,design);
 for(const shot of report.screenshots)write(shot.path);
 const reference=createPlan();
 reference.project={name:'Fixture',audience:'Fixture readers',goal:'Read the profile',readerJobs:['read-profile'],constraints:'Semantic document'};
 reference.noMechanismReason='The profile needs no special mechanism.';
 reference.rejectedAlternatives=[{mechanismId:'progressive-chapter',reason:'No pinned traversal needed.'}];
 reference.qa={reviewedCommit:commit,environment:'Fixture browser',checks:RELEASE_CHECKS.map(id=>({id,status:'pass',notes:'Synthetic observation for test only',evidencePath:'qa/check.txt'}))};
 const scroll=createScrollPlan();scroll.project={name:'Fixture client',audience:'Fixture readers',readerJobs:['read-longform'],constraints:'Semantic document baseline',baseline:'semantic-document'};scroll.noScrollReason='Normal document flow is enough for this fixture.';scroll.rejected=[{systemId:'sticky-evidence-exchange',reason:'No sticky narrative needed for fixture.'}];scroll.qa={reviewedCommit:commit,environment:'Fixture browser',checks:COMMON_CHECKS.map(id=>({id,status:'pass',notes:'Synthetic observed test fixture',evidencePath:'qa/check.txt'}))};
 if(full){write('reference-engineering-plan.json',reference);write('scroll-plan.json',scroll);}
 const save=()=>{const checkIds=['project-checks'];record.agency.handoffs=[{fromRole:'engineering',toRole:'verification',attempt:1,commit:record.qa.commit,status:'ready',notes:'Synthetic fixture handoff',checkIds}];record.agency.review={status:'pass',commit:record.qa.commit,independence:'self',notes:'Synthetic fixture review',checkIds};if(!record.qa.limitations.some(x=>/independent/i.test(x)))record.qa.limitations.push('Independent reviewer unavailable in fixture');write('execution-plan.json',record);write(ANTI_GENERIC_PATH,report);};
 save();
 const run=(stage='release')=>spawnSync(process.execPath,[cli,'check',path.join(root,'execution-plan.json'),'--stage',stage],{encoding:'utf8'});
 const pass=(stage='release')=>{const r=run(stage);assert.equal(r.status,0,r.stdout+'\n'+r.stderr);};
 const fail=(re)=>{const r=run();assert.notEqual(r.status,0);assert.match(r.stdout+'\n'+r.stderr,re);};
 return {root,write,record,report,reference,scroll,save,pass,fail};
}
test('scoped release requires a valid structured report and safe existing screenshot artifacts',t=>{
 const f=fixture(t);f.pass();
 f.record.qa.checks.find(c=>c.id==='anti-generic').evidence='qa/check.txt';f.save();f.fail(/audit-report/);
 f.record.qa.checks.find(c=>c.id==='anti-generic').evidence=ANTI_GENERIC_PATH;f.save();
 const shot=f.report.screenshots[0].path;fs.unlinkSync(path.join(f.root,shot));f.fail(/ENOENT|Missing/);
 fs.symlinkSync(cli,path.join(f.root,shot));f.fail(/unsafe artifact/i);
 fs.unlinkSync(path.join(f.root,shot));f.write(shot,'Fake screenshot text file');f.fail(/format mismatch/);f.write(shot);f.pass();
 f.report.mobile.states[0].status='not-tested';f.save();f.fail(/mobile-failed/);
 f.report.mobile.states[0].status='pass';f.save();f.pass();
 f.report.dimensions[0].status='critical';f.save();f.fail(/audit-status/);
});
test('full design release accepts legitimate post-review audit metadata without exempting runtime changes',t=>{
 const f=fixture(t,true);f.pass();
 const design=JSON.parse(fs.readFileSync(path.join(f.root,'design-contract.json'),'utf8'));
 const original=design.typography.grammarPlan;delete design.typography.grammarPlan;f.write('design-contract.json',design);f.fail(/type-plan/);
 design.typography.grammarPlan=original;f.write('design-contract.json',design);f.pass();
 f.report.commit='d'.repeat(40);f.save();f.fail(/audit-commit/);
 f.report.commit=f.record.qa.commit;f.save();
 f.write('index.html','<h1>Unreviewed change</h1>');f.fail(/Changes since reviewed commit/);
});

test('reference release is automatic for full designs, permits zero selection and rejects stale proof',t=>{
 const f=fixture(t,true);f.pass();
 fs.unlinkSync(path.join(f.root,'reference-engineering-plan.json'));f.fail(/reference-plan/);
 f.write('reference-engineering-plan.json',f.reference);f.pass();
 f.reference.qa.reviewedCommit='d'.repeat(40);f.write('reference-engineering-plan.json',f.reference);f.fail(/Reference QA reviewed commit/);
 f.reference.qa.reviewedCommit=f.record.qa.commit;
 f.reference.qa.checks[0].evidencePath='index.html';f.write('reference-engineering-plan.json',f.reference);f.fail(/reference-evidence/);
});

test('scroll release requires current SHA and actual observed evidence, including deliberate zero effects',t=>{const f=fixture(t,true);f.pass();fs.unlinkSync(path.join(f.root,'scroll-plan.json'));f.fail(/scroll-plan/);f.write('scroll-plan.json',f.scroll);f.pass();f.scroll.qa.reviewedCommit='d'.repeat(40);f.write('scroll-plan.json',f.scroll);f.fail(/Scroll QA reviewed commit/);f.scroll.qa.reviewedCommit=f.record.qa.commit;f.scroll.qa.checks[0].notes='';f.write('scroll-plan.json',f.scroll);f.fail(/observed notes/);f.scroll.qa.checks[0].notes='Synthetic observed test fixture';f.scroll.qa.checks[0].evidencePath='index.html';f.write('scroll-plan.json',f.scroll);f.fail(/scroll-evidence/);});

test('official release requires valid plugin routing and prevents duplicate builders or unapproved external actions',t=>{const f=fixture(t);f.pass();delete f.record.orchestrationVersion;f.save();f.fail(/routing-version/);f.record.orchestrationVersion=1;f.save();f.pass();f.record.skills.push({name:'engineering-suite-build',role:'engineering',status:'loaded',basis:'Synthetic fixture',reason:'Synthetic fixture',actions:[{kind:'read',target:f.record.project.repository}]});f.save();f.fail(/duplicate-role|routing-duplicate/);f.record.skills.pop();f.record.skills.push({name:'figma',role:'design-workspace',status:'loaded',basis:'Synthetic fixture',reason:'Synthetic fixture',actions:[{kind:'external-transfer',target:'Synthetic fixture workspace'}]});f.save();f.fail(/routing-authorization/);f.record.skills.pop();f.save();f.pass();});

test('official gate requires the actual OS revision and engineering evidence',t=>{const f=fixture(t);f.pass();const original=f.record.project.osRevision;f.record.project.osRevision='b'.repeat(40);f.save();f.fail(/OS revision/);f.record.project.osRevision=original;f.record.engineering.commands[0].exitCode=1;f.save();f.fail(/engineering-command/);f.record.engineering.commands[0].exitCode=0;f.save();f.pass();});

test('predeploy validates source without claiming production smoke; final release requires receipt',t=>{const f=fixture(t,true);f.record.task.surfaces.push('deployment');attachRoutingFixture(f.record);f.record.skills.find(r=>r.role==='deployment').actions.push({kind:'deploy',target:'fixture-project',authorization:'Synthetic approval'});f.record.engineering.deployment={target:'fixture-project',authorization:'Synthetic approval',rollbackTarget:'fixture-prior',smokePlan:'Inspect live fixture route'};f.save();f.pass('predeploy');f.fail(/deployment-smoke|engineering-deployment/);f.record.engineering.deployment={...f.record.engineering.deployment,sourceCommit:f.record.qa.commit,status:'verified',deploymentId:'fixture-deployment',observation:'Synthetic smoke observation',evidence:'qa/check.txt'};f.record.qa.checks.push({id:'deployment-smoke',status:'pass',notes:'Synthetic fixture',evidence:'qa/check.txt'});f.save();f.pass();});
