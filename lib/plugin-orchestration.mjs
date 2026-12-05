// Pure role and permission-record validation; never installs, invokes or grants access to plugins.
const text=x=>typeof x==='string'&&x.trim().length>0;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const arr=x=>Array.isArray(x)?x:[];
export const EFFECTS=Object.freeze(['read','local-write','repo-write','external-write','external-transfer','data-write','deploy']);
const remote=new Set(['repo-write','external-write','external-transfer','data-write','deploy']);
export function validateRoutingRegistry(registry){
 const errors=[],seen=new Set();
 if(!obj(registry)||registry.schemaVersion!==1||!Array.isArray(registry.providers)||!registry.providers.length)return ['Invalid routing registry'];
 for(const p of registry.providers){
  if(!obj(p)||!text(p.id)||seen.has(p.id)||!text(p.role)||!['internal','skill','connector','manual'].includes(p.kind)||typeof p.manual!=='boolean'||!text(p.purpose)||!Array.isArray(p.effects)||!p.effects.includes('read')||p.effects.some(e=>!EFFECTS.includes(e))||new Set(p.effects).size!==p.effects.length){errors.push('Invalid provider: '+p?.id);continue;}
  if(p.kind==='connector'&&p.manual)errors.push('Connector cannot be manually claimed: '+p.id);
  seen.add(p.id);
 }
 return errors;
}
export function requiredRoles(record){
 const t=record?.task,s=arr(t?.surfaces),roles=['orchestration','engineering','verification'];
 if(['branch','direct-main'].includes(record?.delivery?.mode))roles.push('repository');
 if(['new-design','visual-revision'].includes(t?.type)||s.some(x=>['ui','motion'].includes(x)))roles.push('visual-review','mobile');
 if(t?.type==='new-design')roles.push('typography','voice');
 if(t?.type==='new-design'||s.includes('motion'))roles.push('reference','scroll');
 if(s.includes('data'))roles.push('database');
 if(s.includes('deployment'))roles.push('deployment');
 return roles;
}
export function suggestRoutes(record,registry){
 if(validateRoutingRegistry(registry).length)throw Error('Invalid routing registry');
 return requiredRoles(record).map(role=>({role,candidates:registry.providers.filter(p=>p.role===role).map(p=>({id:p.id,kind:p.kind,purpose:p.purpose})),availability:'must-discover'}));
}
export function validateOrchestration(record,registry){
 const issues=[],add=(code,field,message)=>issues.push({code,field,message});
 const errors=validateRoutingRegistry(registry);if(errors.length){for(const e of errors)add('routing-registry','skills',e);return issues;}
 if(record?.orchestrationVersion!==1){add('routing-version','orchestrationVersion','Migrate execution record to orchestrationVersion 1; do not invent past tool usage');return issues;}
 if(!Array.isArray(record.skills)){add('routing-shape','skills','Record actual routes');return issues;}
 const providers=new Map(registry.providers.map(p=>[p.id,p])),active=new Map(),seen=new Set(),unavailable=[];
 for(const [i,row] of record.skills.entries()){
  const field='skills.'+i,p=providers.get(row?.name);
  if(!obj(row)||!p||p.role!==row.role||!['loaded','manual','unavailable'].includes(row.status)||!text(row.reason)||!text(row.basis)){add('routing-provider',field,'Use a registered provider/role with observed availability basis and reason');continue;}
  if(seen.has(row.name))add('routing-duplicate',field,'Record a provider only once');seen.add(row.name);
  if(!Array.isArray(row.actions)){add('routing-actions',field,'Record allowed actions explicitly');continue;}
  if(row.status==='unavailable'){
   if(row.actions.length||!text(row.fallback))add('routing-unavailable',field,'Unavailable route has no actions and needs a concrete fallback or blocker');
   unavailable.push(row);continue;
  }
  if(row.status==='manual'&&!p.manual)add('routing-manual',field,'Unavailable external connector cannot be claimed as manual execution');
  if(active.has(row.role))add('routing-duplicate',field,'One active owner per responsibility');active.set(row.role,row);
  const actionSeen=new Set();
  if(!row.actions.length)add('routing-actions',field,'Active route needs an explicit action');
  for(const [j,a] of row.actions.entries()){
   const af=field+'.actions.'+j;
   if(!obj(a)||!p.effects.includes(a.kind)||!text(a.target)){add('routing-effect',af,'Action must match provider capability and concrete target');continue;}
   const key=JSON.stringify([a.kind,a.target]);if(actionSeen.has(key))add('routing-duplicate',af,'Duplicate action');actionSeen.add(key);
   if(remote.has(a.kind)&&!text(a.authorization))add('routing-authorization',af,'Remote mutation or external transfer needs explicit task-scoped authorization');
   if(a.kind==='repo-write'&&(record?.delivery?.mode==='local'||a.target!==record?.project?.repository))add('routing-scope',af,'Repository write must target the authorized execution repository and nonlocal delivery mode');
   if(a.kind==='deploy'&&!arr(record?.task?.surfaces).includes('deployment'))add('routing-scope',af,'Deployment must be within declared task surfaces');
   if(a.kind==='data-write'&&!arr(record?.task?.surfaces).includes('data'))add('routing-scope',af,'Data mutation must be within declared task surfaces');
   if(['external-write','external-transfer'].includes(a.kind)&&p.kind!=='connector')add('routing-effect',af,'External action requires an actual connector');
  }
 }
 for(const role of requiredRoles(record))if(!active.has(role))add('routing-required','skills','Missing active route for '+role);
 for(const row of unavailable)if(requiredRoles(record).includes(row.role)&&!active.has(row.role))add('routing-blocked','skills','Required capability unavailable without active alternative: '+row.role);
 if(record?.delivery?.mode==='direct-main'&&!arr(active.get('repository')?.actions).some(a=>a?.kind==='repo-write'))add('routing-scope','skills','Direct main requires an authorized repository write route');
 return issues;
}
