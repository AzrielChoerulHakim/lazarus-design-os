// Mobile release review reuses anti-generic captures and the full-design section ledger.
export const MOBILE_STATE_IDS=Object.freeze(["normal-scroll","navigation-touch","long-content","text-resize","spacing-override","reduced-motion","motion-stability"]);
export const MOBILE_WIDTHS=Object.freeze([320,390]);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const txt=x=>typeof x==='string'&&x.trim().length>0;
export function createMobileReview(){return {schemaVersion:1,device:{mode:'',details:'',limitations:''},sections:[],inspections:[],states:[]};}
export function validateMobileReview(report,{design=null}={}){
 const errors=[],add=(code,field,message)=>errors.push({code,field,message});
 const m=report?.mobile;
 if(!obj(m)||m.schemaVersion!==1){add('mobile-review','mobile','Complete the structured mobile integrity review');return errors;}
 if(!obj(m.device)||!['emulated','physical','mixed'].includes(m.device.mode)||!txt(m.device.details)||!txt(m.device.limitations))add('mobile-device','mobile.device','Identify actual devices/browser and disclose untested platforms');
 const shots=new Map((Array.isArray(report?.screenshots)?report.screenshots:[]).filter(obj).map(s=>[s.path,s]));
 const sections=design?design?.mobile?.sections:m.sections;
 const inspections=design?design?.qa?.mobileInspections:m.inspections;
 if(design&&(!Array.isArray(m.sections)||m.sections.length||!Array.isArray(m.inspections)||m.inspections.length))add('mobile-scope','mobile','Full designs reuse design.mobile.sections and qa.mobileInspections, do not duplicate them');
 const validSections=Array.isArray(sections)&&sections.length>0&&sections.length<=100&&sections.every(txt)&&new Set(sections).size===sections.length;
 if(!validSections)add('mobile-scope','mobile.sections','Declare unique actual section IDs (full design uses design contract)');
 const seen=new Set();
 if(!Array.isArray(inspections)||inspections.length>200)add('mobile-inspection','mobile.inspections','Supply section inspections');
 else for(const r of inspections){
  if(!obj(r)||!validSections||!sections.includes(r.section)||!MOBILE_WIDTHS.includes(r.width)){add('mobile-inspection','mobile.inspections','Unknown section or width');continue;}
  const key=JSON.stringify([r.section,r.width]),shot=shots.get(r.path);
  if(seen.has(key))add('mobile-inspection','mobile.inspections','Duplicate section inspection '+key);seen.add(key);
  if(r.status!=='pass'||!txt(r.notes))add('mobile-failed','mobile.inspections','Resolve or test section '+key);
  if(!shot||shot.width!==r.width||shot.surface!==r.section)add('mobile-evidence','mobile.inspections','Section screenshot must be declared with matching width and exact surface ID: '+key);
 }
 if(validSections)for(const section of sections)for(const width of MOBILE_WIDTHS)if(!seen.has(JSON.stringify([section,width])))add('mobile-coverage','mobile.inspections','Missing '+section+' at '+width+'px');
 const required=new Set(MOBILE_WIDTHS.flatMap(w=>MOBILE_STATE_IDS.map(id=>w+':'+id)));required.add('landscape');
 const done=new Set();
 if(!Array.isArray(m.states)||m.states.length>required.size)add('mobile-state','mobile.states','Record each mobile state exactly once');
 else for(const r of m.states){
  if(!obj(r)){add('mobile-state','mobile.states','Invalid state');continue;}
  const key=r.id==='landscape'?'landscape':r.width+':'+r.id,shot=shots.get(r.path);
  if(!required.has(key)||done.has(key)){add('mobile-state','mobile.states','Unexpected or duplicate state '+key);continue;}done.add(key);
  if(r.status!=='pass'||!txt(r.notes))add('mobile-failed','mobile.states','Resolve or test state '+key);
  if(!shot||shot.width!==r.width||shot.state!==r.id||(r.id==='landscape'&&!(shot.height<=500&&shot.width>shot.height)))add('mobile-evidence','mobile.states','Screenshot must match viewport and tested state '+key);
 }
 for(const key of required)if(!done.has(key))add('mobile-state','mobile.states','Missing state '+key);
 return errors;
}
