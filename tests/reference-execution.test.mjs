import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inspectReferenceExecution } from '../lib/reference-execution.mjs';
import { createPlan } from '../lib/reference-engineering.mjs';
import { createScrollPlan } from '../lib/scroll-director.mjs';
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'reference-bridge-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const save=(name,data)=>fs.writeFileSync(path.join(root,name),JSON.stringify(data));
 const reference=createPlan();
 reference.project={name:'Fixture client',audience:'Readers of evidence',goal:'Compare records',readerJobs:['compare-states'],constraints:'Static hosting'};
 reference.evidence=[{id:'E1',claim:'Synthetic evidence',source:'Fixture',status:'verified',tags:['verified-evidence']}];
 reference.selections=[{mechanismId:'evidence-state',sourceBasis:'notes-only',why:'Compare documented records without losing context.',audienceBenefit:'Readers can associate each record with its explanation.',implementation:'Shared state controls selected record and explanation.',fallback:'Normal document displays all evidence without scripting.',evidenceIds:['E1'],nonTransferable:['Source blue theme','Original marine illustration'],motionJustification:'Motion is optional feedback only.'}];
 reference.rejectedAlternatives=[{mechanismId:'progressive-chapter',reason:'Ordinary navigation is sufficient.'}];
 const scroll=createScrollPlan();scroll.project={name:'Fixture client',audience:'Evidence readers',constraints:'Static hosting and small phones',baseline:'semantic-document',readerJobs:['read-evidence','compare-artifacts']};
 scroll.evidence=[{id:'E1',claim:'Synthetic record',source:'Fixture',status:'verified',tags:['verified-evidence','verified-sections','licensed-media','paired-authentic-assets']}];
 const selected=systemId=>({systemId,why:'A verified narrative requires a stable panel across source facts.',readerBenefit:'Readers compare content while preserving context.',implementation:'Semantic HTML with optional synchronized selection.',stateSource:'Actual ordered evidence IDs in semantic sections.',sourceBasis:'docs-reviewed',evidenceIds:['E1'],nonTransferable:['Source colors and style','Source layout and imagery'],rejectionConsidered:'Horizontal pinning would obstruct document reading.',fallback:{noJs:'Keep all textual evidence in normal ordered sections.',reducedMotion:'Use static figures with automatic document height.',mobile:'Place each figure beside its relevant evidence in reading order.'}});
 scroll.selections=[selected('sticky-evidence-exchange'),selected('chapter-index-sync')];
 scroll.rejected=[{systemId:'horizontal-editorial-gallery',reason:'No authentic panoramic sequence exists.'}];
 return {root,save,reference,scroll,record:{task:{type:'new-design',surfaces:['ui']},qa:{commit:'a'.repeat(40)}}};
}
test('new designs require a decision; scoped static maintenance avoids repeated discovery',t=>{
 const f=fixture(t);assert.ok(inspectReferenceExecution(f.root,f.record).issues.some(i=>i.code==='reference-plan'));
 f.record.task={type:'bugfix',surfaces:['ui']};assert.deepEqual(inspectReferenceExecution(f.root,f.record).issues,[]);
 f.record.task.surfaces=['motion'];assert.ok(inspectReferenceExecution(f.root,f.record).issues.some(i=>i.code==='reference-plan'));
 f.save('reference-engineering-plan.json',f.reference);assert.ok(inspectReferenceExecution(f.root,f.record).issues.some(i=>i.code==='scroll-plan'));f.scroll.selections=[];f.scroll.noScrollReason='Simple document flow serves the entire reader task.';f.save('scroll-plan.json',f.scroll);assert.deepEqual(inspectReferenceExecution(f.root,f.record).issues,[]);
});
test('combined budget is checked automatically from canonical plans',t=>{
 const f=fixture(t);f.save('reference-engineering-plan.json',f.reference);f.save('scroll-plan.json',f.scroll);
 assert.ok(inspectReferenceExecution(f.root,f.record).issues.some(i=>i.message.includes('limit is two project-wide')));
 f.scroll.selections.pop();f.save('scroll-plan.json',f.scroll);assert.deepEqual(inspectReferenceExecution(f.root,f.record).issues,[]);
});
test('nonvisual tasks do not revalidate unrelated historical plans',t=>{
 const f=fixture(t);f.save('reference-engineering-plan.json',{});f.record.task={type:'maintenance',surfaces:['docs']};
 assert.deepEqual(inspectReferenceExecution(f.root,f.record),{issues:[],artifacts:[]});
});
