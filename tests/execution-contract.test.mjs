import test from 'node:test';
import {attachMobileFixture} from './fixtures/mobile.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DIRECTION_IDS, validateDirectionCatalogue } from '../lib/visual-direction-lock.mjs';
import { ANTI_GENERIC_PATH, createAntiGenericReport } from '../lib/anti-generic-contract.mjs';
import { createExecutionPlan, requiredChecks, validateExecution } from '../lib/execution-contract.mjs';
const catalogue = JSON.parse(fs.readFileSync(new URL('../data/visual-directions.json', import.meta.url), 'utf8'));
const ids = catalogue.directions.map(d => d.id);
const validate = (r, extra = {}) => validateExecution(r, extra);
const fixture = () => {
 const r = createExecutionPlan();
 r.project = { repository: 'test/client', baseCommit: 'a'.repeat(40), osRevision: 'b'.repeat(40) };
 r.task = { type: 'bugfix', objective: 'Fix header overflow', surfaces: ['ui'], paths: ['styles.css'], preserve: ['Existing content'], acceptance: ['No overflow'] };
 r.visual = { ...r.visual, directionId: 'halfmile', priorDirectionId: 'halfmile', rationale: 'Maintain current journey' };
 r.skills = [{name:'lazarus-execution',role:'orchestration',status:'manual',reason:'Follow SOP'}];
 r.delivery = {mode:'branch',authorization:''};
 return r;
};
test('catalogue is exactly the seven approved directions, in order', () => {
 assert.deepEqual(ids, ['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline']);
 assert.deepEqual(catalogue.directions.map(d=>d.name), ["Storybook Kartun","Halfmile","Ninth Meridian","Cullet","MØDE","Pencil Sketch Loader","Orbit Timeline"]);
 assert.deepEqual(catalogue.directions.map(d=>d.repository), ["AzrielChoerulHakim/LAZARUS_StorybookCartoon","AzrielChoerulHakim/LAZARUS_Halfmile","AzrielChoerulHakim/LAZARUS_Ninthmeridian","AzrielChoerulHakim/LAZARUS_Cullet","AzrielChoerulHakim/LAZARUS_Mode","AzrielChoerulHakim/LAZARUS_Pencilsketchloader","AzrielChoerulHakim/LAZARUS_Orbittimeline"]);
 assert.deepEqual(catalogue.directions.map(d=>d.preview), ["https://lazarus-foreshore.vercel.app/","https://lazarus-halfmile.vercel.app/","https://lazarus-ninthmeridian.vercel.app/","https://lazarus-cullet.vercel.app/","https://lazarus-mode.vercel.app/","https://lazarus-pencilsketchloader.vercel.app/","https://lazarus-orbittimeline.vercel.app/"]);
 assert.ok(catalogue.directions.every(d=>/^[a-f0-9]{40}$/.test(d.revision)));
 assert.equal(catalogue.directions[0].route,'desain/foreshore.html'); // Legacy gallery route, not the old Foreshore family.
 assert.ok(catalogue.directions.every((d,i)=>d.order===i+1&&d.route==='desain/'+d.id+'.html'&&d.fallback));
});
test('malformed, blank and unauthorized direct-main records fail closed', () => {
 for(const r of [null,[],{},createExecutionPlan()]) assert.ok(validate(r).length);
 const r=fixture(); assert.deepEqual(validate(r),[]);
 r.delivery.mode='direct-main'; assert.ok(validate(r).some(e=>e.code==='authorization'));
 r.delivery.authorization='Owner requested direct main'; assert.deepEqual(validate(r),[]);
});
test('maintenance keeps existing direction unless change is explicitly authorized', () => {
 const r=fixture(); r.visual.directionId='cullet';
 assert.ok(validate(r).some(e=>e.code==='direction-change'));
 r.visual.changeAuthorization='Owner requested Cullet'; assert.deepEqual(validate(r),[]);
 r.visual.directionId='eighth'; assert.ok(validate(r).some(e=>e.code==='direction'));
});
test('historical seven mapped concepts remain compatible with the actual selection', () => {
 const r=fixture(); r.task.type='new-design';r.visual.designContract='design-contract.json';
 r.visual.conceptMap=ids.map((directionId,i)=>({directionId,conceptId:String(i),reason:'Task-specific comparison'}));
 const design={concepts:ids.map((_,i)=>({id:String(i)})),selection:{conceptId:'1'}};
 assert.deepEqual(validate(r,{design}),[]);
 design.selection.conceptId='2';assert.ok(validate(r,{design}).some(e=>e.code==='concept-selection'));
 r.visual.conceptMap[0].conceptId=r.visual.conceptMap[1].conceptId;assert.ok(validate(r,{design}).some(e=>e.code==='concept-map'));
});
test('release blocks missing, failed and unsafe evidence; motion checks are additive', () => {
 const r=fixture();r.task.surfaces.push('motion');
 assert.ok(requiredChecks(r).includes('motion-fallback'));
 assert.ok(validate(r,{stage:'release'}).some(e=>e.code==='required-check'));
 r.qa={commit:'c'.repeat(40),environment:'Fixture',limitations:[],checks:requiredChecks(r).map(id=>({id,status:'pass',notes:'Fixture only',evidence:'qa/test.txt'}))};
 const audit=createAntiGenericReport();Object.assign(audit,{project:r.project.repository,commit:r.qa.commit,scope:'Synthetic fixture',reviewer:'Fixture',environment:'Fixture',comparison:{status:'unavailable',notes:'Fixture has no prior work'}});
 audit.screenshots=[320,390,1440,844].map(width=>({width,height:width===844?390:900,surface:'/',path:'qa/screen-'+width+'.png'}));
 for(const row of audit.dimensions)Object.assign(row,{status:'pass',element:row.id,observation:'Fixture only',rationale:'Fixture only',action:'Fixture only',screenshots:[audit.screenshots[0].path]});
 attachMobileFixture(audit);
 r.qa.checks.find(c=>c.id==='anti-generic').evidence=ANTI_GENERIC_PATH;
 assert.deepEqual(validate(r,{stage:'release',antiGeneric:audit}),[]);
 r.qa.checks[0].evidence='qa/../src/a.js';assert.ok(validate(r,{stage:'release'}).some(e=>e.code==='evidence'));
 r.qa.checks[1].status='fail';assert.ok(validate(r,{stage:'release'}).some(e=>e.code==='failed-check'));
});
test('docs-only maintenance does not force a redesign; duplicate active roles fail', () => {
 const r=fixture();r.task.type='maintenance';r.task.surfaces=['docs'];r.visual=createExecutionPlan().visual;
 assert.deepEqual(validate(r),[]);assert.deepEqual(requiredChecks(r),['scope-diff','project-checks','acceptance-review']);
 r.skills.push({name:'other',role:'orchestration',status:'loaded',reason:'Duplicate'});assert.ok(validate(r).some(e=>e.code==='duplicate-role'));
});

test('direct selection requires one mapped concept, not seven; wrong or unapproved selection fails', () => {
 const r=fixture();r.task.type='new-design';r.visual.designContract='design-contract.json';
 const design={concepts:[{id:'A'}],selection:{conceptId:'A'}};
 r.visual.conceptMap=[{directionId:'halfmile',conceptId:'A',reason:'Client-approved direction'}];
 assert.deepEqual(validate(r,{design}),[]);
 r.visual.conceptMap[0].directionId='cullet';
 assert.ok(validate(r,{design}).some(e=>e.code==='concept-selection'));
 r.visual.conceptMap[0].directionId='unapproved';
 assert.ok(validate(r,{design}).some(e=>e.code==='concept-map'));
 r.visual.conceptMap=[];
 assert.ok(validate(r,{design}).some(e=>e.code==='concept-map'));
});

test('locked catalogue rejects additions, reordering, renamed identities, altered routes and missing provenance', () => {
 assert.deepEqual(validateDirectionCatalogue(catalogue),[]);
 assert.deepEqual(DIRECTION_IDS,ids);
 for(const mutate of [
  c=>c.directions.push({...c.directions[0],id:'eighth'}),
  c=>c.directions.reverse(),
  c=>c.directions[0].name='Renamed',
  c=>c.directions[0].name='Foreshore',
  c=>c.directions[0].repository='other/repo',
  c=>c.directions[0].preview='https://example.com/',
  c=>c.directions[0].revision='main',
  c=>c.directions[0].route='desain/other.html',
  c=>c.directions[0].fallback='',
  c=>c.source.repository='other/repo',
  c=>c.source.commit='main'
 ]){const c=structuredClone(catalogue);mutate(c);assert.ok(validateDirectionCatalogue(c).length);}
});
test('direct validator cannot accept an injected eighth family or bypass a known lock with existing', () => {
 const r=fixture();r.visual.directionId='eighth';r.visual.changeAuthorization='Owner request';
 assert.ok(validateExecution(r,{directionIds:['eighth','halfmile']}).some(e=>e.code==='direction'));
 r.visual.directionId='existing';r.visual.existingIdentity='Unspecified legacy site';
 assert.ok(validate(r).some(e=>e.code==='direction'));
});
test('full redesign of an existing identity still requires explicit direction change authorization', () => {
 const r=fixture();r.task.type='new-design';r.visual.designContract='design-contract.json';
 r.visual.directionId='cullet';r.visual.conceptMap=[{directionId:'cullet',conceptId:'A',reason:'Material-led work'}];
 const design={concepts:[{id:'A'}],selection:{conceptId:'A'}};
 assert.ok(validate(r,{design}).some(e=>e.code==='direction-change'));
 r.visual.changeAuthorization='User requested Cullet';assert.deepEqual(validate(r,{design}),[]);
});
