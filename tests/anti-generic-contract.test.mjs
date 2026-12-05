import test from 'node:test';
import {attachMobileFixture} from './fixtures/mobile.mjs';
import assert from 'node:assert/strict';
import { createAntiGenericReport, validateAntiGeneric, ANTI_GENERIC_DIMENSIONS, ANTI_GENERIC_PATH } from '../lib/anti-generic-contract.mjs';
import { createExecutionPlan, requiredChecks, validateExecution } from '../lib/execution-contract.mjs';

const fixture = (full=false) => {
 const report=createAntiGenericReport();
 Object.assign(report,{project:'test/client',commit:'c'.repeat(40),scope:'Fixture header and main flow',reviewer:'Fixture reviewer',environment:'Fixture Chromium',comparison:{status:'unavailable',notes:'No previous client work supplied'}});
 report.screenshots=(full?[320,390,640,768,1024,1440]:[320,390,1440]).map(width=>({width,height:900,surface:'/',path:'qa/visual-'+width+'.png'}));
 report.screenshots.push({width:844,height:390,surface:'/',path:'qa/visual-landscape.png'});
 for(const row of report.dimensions)Object.assign(row,{status:'pass',element:'Fixture '+row.id,observation:'Synthetic observation for validator tests only',rationale:'Synthetic source and reader task',action:'Retain fixture',screenshots:[report.screenshots[0].path,report.screenshots.find(s=>s.width===1440).path]});
 return attachMobileFixture(report);
};
const check=(r,full=false)=>validateAntiGeneric(r,{expectedProject:'test/client',expectedCommit:'c'.repeat(40),full});
const has=(r,code,full=false)=>check(r,full).some(i=>i.code===code);
test('blank or malformed reports fail closed, with twelve required dimensions',()=>{
 assert.equal(ANTI_GENERIC_DIMENSIONS.length,12);
 for(const v of [null,[],{},createAntiGenericReport(),{...fixture(),dimensions:[null]}])assert.ok(check(v).length);
 assert.deepEqual(check(fixture()),[]);
});
test('full designs require six widths and landscape; scoped work needs three widths and landscape',()=>{
 assert.deepEqual(check(fixture(true),true),[]);
 assert.ok(has(fixture(),'audit-viewport',true));
 const r=fixture();r.screenshots=r.screenshots.filter(s=>!(s.height<=500&&s.width>s.height));assert.ok(has(r,'audit-viewport'));
});
test('every dimension is required and any unresolved or untested finding blocks release',()=>{
 for(const status of ['needs-work','critical','not-tested','not-applicable','fail']){
  const r=fixture();r.dimensions.find(d=>d.id==='palette').status=status;assert.ok(has(r,'audit-status'));
 }
 const r=fixture();r.dimensions=r.dimensions.filter(d=>d.id!=='svg-illustration');assert.ok(has(r,'audit-dimension'));
 const duplicate=fixture();duplicate.dimensions.push(duplicate.dimensions[0]);assert.ok(has(duplicate,'audit-dimension'));
 const unknown=fixture();unknown.dimensions[0].id='invented';assert.ok(has(unknown,'audit-dimension'));
});
test('evidence must be real declared screenshot paths, no traversal, duplicates, or empty rationale',()=>{
 const r=fixture();r.dimensions[0].screenshots=['qa/absent.png'];assert.ok(has(r,'audit-reference'));
 const bad=fixture();bad.screenshots[0].path='qa/../outside.png';assert.ok(has(bad,'audit-screenshot'));
 const repeated=fixture();repeated.screenshots[1].path=repeated.screenshots[0].path;assert.ok(has(repeated,'audit-screenshot'));
 const empty=fixture();empty.dimensions[0].rationale=' ';assert.ok(has(empty,'audit-observation'));
});
test('audit is bound to exact project and commit; unavailable comparison must be disclosed',()=>{
 const r=fixture();r.commit='d'.repeat(40);r.project='other/client';assert.ok(has(r,'audit-commit'));assert.ok(has(r,'audit-project'));
 r.comparison={status:'unavailable',notes:''};assert.ok(has(r,'audit-comparison'));
});
test('execution release rejects a generic pass note and enforces structured audit only for visual tasks',()=>{
 const r=createExecutionPlan();
 r.project={repository:'test/client',baseCommit:'a'.repeat(40),osRevision:'b'.repeat(40)};
 r.task={type:'bugfix',objective:'Fixture',surfaces:['ui'],paths:['styles.css'],preserve:['Content'],acceptance:['No overflow']};
 r.visual={...r.visual,directionId:'halfmile',priorDirectionId:'halfmile',rationale:'Fixture direction'};
 r.skills=[{name:'lazarus-execution',role:'orchestration',status:'manual',reason:'Fixture'}];
 r.delivery={mode:'branch',authorization:''};
 r.qa={commit:'c'.repeat(40),environment:'Fixture',limitations:[],checks:requiredChecks(r).map(id=>({id,status:'pass',notes:'Fixture',evidence:'qa/test.txt'}))};
 assert.ok(validateExecution(r,{stage:'release'}).some(e=>e.code==='audit-report'));
 const check=r.qa.checks.find(c=>c.id==='anti-generic');check.evidence=ANTI_GENERIC_PATH;
 assert.deepEqual(validateExecution(r,{stage:'release',antiGeneric:fixture()}),[]);
 const bad=fixture();bad.dimensions[0].status='critical';assert.ok(validateExecution(r,{stage:'release',antiGeneric:bad}).some(e=>e.code==='audit-status'));
 r.task.surfaces=['backend'];r.visual=createExecutionPlan().visual;r.qa.checks=requiredChecks(r).map(id=>({id,status:'pass',notes:'Fixture',evidence:'qa/test.txt'}));
 assert.deepEqual(validateExecution(r,{stage:'release'}),[]);
 r.qa.checks.push({id:'anti-generic',status:'pass',notes:'Fixture',evidence:ANTI_GENERIC_PATH});
 assert.ok(validateExecution(r,{stage:'release',antiGeneric:{screenshots:[{path:'index.html'}]}}).some(e=>e.code==='audit-report'));
});
