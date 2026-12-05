// Qualitative typographic grammar; no aesthetic score or fixed fonts.
const text=x=>typeof x==='string'&&x.trim().length>0;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const norm=x=>x.normalize('NFKC').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const TYPE_TASKS=Object.freeze(["scan","read","compare","navigate","explore","follow","decide","verify"]);
export const TYPE_ROLES=Object.freeze(['title','heading','lead','body','caption','metadata','navigation','control','data','annotation','quote','status']);
export function createTypographyPlan(){return {"schemaVersion":1,"readerTask":"","taskTags":[],"thesis":"","contentSource":"","language":"","specimens":[],"roles":[],"comparison":{"status":"unavailable","notes":""}};}
export function validateTypographyCatalogue(c){
 const issues=[],add=(code,field,message)=>issues.push({code,field,message});
 if(!obj(c)||c.schemaVersion!==1||JSON.stringify(c.tasks)!==JSON.stringify(TYPE_TASKS)||!Array.isArray(c.grammars)||c.grammars.length<3||c.grammars.length>100){add('type-catalogue','catalogue','Invalid catalogue');return issues;}
 const ids=new Set();
 for(const [i,g] of c.grammars.entries()){
  if(!obj(g)||!text(g.id)||!/^[a-z][a-z0-9-]+$/.test(g.id)||ids.has(g.id)){add('type-catalogue','grammars.'+i,'Unique grammar ID required');continue;}ids.add(g.id);
  if(!Array.isArray(g.tasks)||!g.tasks.length||g.tasks.some(t=>!TYPE_TASKS.includes(t))||new Set(g.tasks).size!==g.tasks.length)add('type-catalogue',g.id,'Invalid task tags');
  for(const k of ['name','lead','composition','roles','mobile','avoid'])if(!text(g[k]))add('type-catalogue',g.id+'.'+k,'Document actual grammar behavior');
 }
 return issues;
}
export function suggestGrammars(c,tags){
 if(validateTypographyCatalogue(c).length)throw Error('Invalid catalogue');
 if(!Array.isArray(tags)||!tags.length||tags.some(t=>!TYPE_TASKS.includes(t))||new Set(tags).size!==tags.length)throw Error('Use unique reader-task tags: '+TYPE_TASKS.join(', '));
 return c.grammars.map((g,i)=>({g,i,matched:g.tasks.filter(t=>tags.includes(t))})).filter(x=>x.matched.length).sort((a,b)=>b.matched.length-a.matched.length||a.i-b.i).map(({g,matched})=>({...g,matched}));
}
export function validateTypographyPlan(p,{catalogue,typography}={}){
 const issues=validateTypographyCatalogue(catalogue),add=(code,field,message)=>issues.push({code,field,message});
 if(issues.length)return issues;
 if(!obj(p)||p.schemaVersion!==1){add('type-plan','grammarPlan','Complete typography grammar plan');return issues;}
 for(const k of ['readerTask','thesis','contentSource','language'])if(!text(p[k]))add('type-plan',k,'Record actual '+k);
 if(!Array.isArray(p.taskTags)||!p.taskTags.length||p.taskTags.some(t=>!TYPE_TASKS.includes(t))||new Set(p.taskTags).size!==p.taskTags.length)add('type-plan','taskTags','Use unique reader-task tags');
 if(!obj(typography)||!text(typography.contentSource)||p.contentSource!==typography.contentSource)add('type-source','contentSource','Match actual copy source in design contract');
 if(!obj(p.comparison)||!['observed','unavailable'].includes(p.comparison.status)||!text(p.comparison.notes))add('type-plan','comparison','Compare actual prior work or disclose unavailability');
 const supplied=Array.isArray(typography?.specimens)?typography.specimens:[],expected=new Set(supplied.map(s=>s?.id)),used=new Set(),grammars=new Set(),signatures=new Set();
 if(supplied.length!==3||expected.size!==3||[...expected].some(x=>!text(x))||!expected.has(typography?.chosenId))add('type-specimen','specimens','Link three actual same-copy specimens and chosen ID');
 if(!Array.isArray(p.specimens)||p.specimens.length!==3)add('type-specimen','specimens','Map exactly three distinct grammar proofs');
 else for(const [i,s] of p.specimens.entries()){
  if(!obj(s)){add('type-specimen','specimens.'+i,'Invalid specimen');continue;}
  if(!expected.has(s.specimenId)||used.has(s.specimenId))add('type-specimen','specimens.'+i,'Map each actual specimen once');used.add(s.specimenId);
  if(!catalogue.grammars.some(g=>g.id===s.grammarId)||grammars.has(s.grammarId))add('type-grammar','specimens.'+i,'Use distinct catalogue grammars');grammars.add(s.grammarId);
  for(const k of ['readingOrder','composition','hierarchy','rationale','tradeoff'])if(!text(s[k]))add('type-plan','specimens.'+i+'.'+k,'Explain '+k);
  if(['readingOrder','composition','hierarchy'].every(k=>text(s[k]))){const sig=['readingOrder','composition','hierarchy'].map(k=>norm(s[k])).join('|');if(signatures.has(sig))add('type-duplicate','specimens.'+i,'Font swap does not change reading grammar');signatures.add(sig);}
 }
 const roles=new Set();
 if(!Array.isArray(p.roles)||p.roles.length>TYPE_ROLES.length)add('type-role','roles','Record semantic roles');
 else for(const [i,r] of p.roles.entries()){
  if(!obj(r)||!TYPE_ROLES.includes(r.id)||roles.has(r.id)){add('type-role','roles.'+i,'Unique semantic role required');continue;}roles.add(r.id);
  for(const k of ['purpose','example','family','license','source','fallback','size','leading','tracking','measure','mobile'])if(!text(r[k]))add('type-role-field','roles.'+r.id+'.'+k,'Record actual '+k);
 }
 for(const id of ['title','body'])if(!roles.has(id))add('type-role','roles','Required core role '+id);
 if(!roles.has('control')&&!roles.has('navigation'))add('type-role','roles','Record control or navigation role');
 return issues;
}
