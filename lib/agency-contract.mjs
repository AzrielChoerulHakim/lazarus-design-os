// Documentary ownership and handoff validation only; no tool calls or agent spawning.
function isText(x){return typeof x==="string"&&x.trim().length>0}

function list(x){return Array.isArray(x)?x:[]}

function validSHA(x){return typeof x==="string"&&/^[a-f0-9]{40}$/.test(x)}

export function validateAgentRegistry(registry,providerRegistry){
 const errors=[],ids=new Set(),roles=new Set(list(providerRegistry?.providers).map(p=>p.role));
 if(registry?.schemaVersion!==1||!list(registry.agents).length||!validSHA(registry?.upstream?.revision)||registry?.upstream?.license!=="MIT")return ["Invalid agency registry"];
 for(const a of registry.agents){
  if(!a||!isText(a.id)||ids.has(a.id)||!["product","creative","engineering","quality"].includes(a.division)||!isText(a.name)||!isText(a.mission)||a.profile!==`agents/${a.division}/${a.id}.md`||!/^[a-z][a-z0-9-]*$/.test(a.id)||!Array.isArray(a.roles)||!a.roles.length||new Set(a.roles).size!==a.roles.length||a.roles.some(r=>!roles.has(r))||!(a.source===null||isText(a.source)))errors.push("Invalid agent: "+a?.id);
  ids.add(a?.id);
 }
 for(const role of roles)if(!registry.agents.some(a=>list(a?.roles).includes(role)))errors.push("No specialist for "+role);
 return errors;
}

function preferredAgent(role,record){
 const s=list(record?.task?.surfaces),t=record?.task?.type;
 const defaults={orchestration:"agency-orchestrator",repository:"agency-orchestrator",planning:"project-shepherd",ux:"ux-architect","visual-consult":"creative-director","design-workspace":"ui-designer","asset-workspace":"visual-storyteller",typography:"typography-director",voice:"voice-director",reference:"motion-director",scroll:"motion-director","interaction-craft":"motion-director","visual-review":"anti-generic-reviewer",mobile:"mobile-integrity-auditor",verification:"reality-checker",database:"backend-architect",deployment:"devops-engineer","api-docs":"software-architect","independent-review":"reality-checker"};
 if(role==="engineering")return t==="bugfix"||t==="visual-revision"||t==="maintenance"?"minimal-change-engineer":s.includes("ui")||s.includes("motion")?"frontend-developer":s.includes("backend")||s.includes("data")?"backend-architect":s.includes("deployment")?"devops-engineer":"software-architect";
 return defaults[role];
}

export function suggestAgency(record,registry,required=[]){
 const roles=[...new Set([...required,...list(record?.skills).filter(s=>["loaded","manual"].includes(s?.status)).map(s=>s.role)])];
 return roles.map(role=>({role,recommended:preferredAgent(role,record),candidates:list(registry?.agents).filter(a=>a.roles.includes(role)).map(a=>a.id),availability:"must-discover"}));
}

export function createAgencyRecord(){return {version:1,mode:"",assignments:[],handoffs:[],review:null}}

export function validateAgency(record,registry,providerRegistry,{stage="plan",required=[]}={}){
 const issues=[],add=(code,field,message)=>issues.push({code,field,message});
 for(const message of validateAgentRegistry(registry,providerRegistry))add("agency-registry","agency",message);
 if(issues.length)return issues;
 const a=record?.agency;
 if(!a||a.version!==1||!["single-agent","multi-agent"].includes(a.mode)||!Array.isArray(a.assignments)||!Array.isArray(a.handoffs)){add("agency-shape","agency","Current execution requires agency v1 with actual mode, assignments and handoffs");return issues}
 const active=new Map(list(record.skills).filter(s=>["loaded","manual"].includes(s?.status)).map(s=>[s.role,s])),profiles=new Map(registry.agents.map(p=>[p.id,p])),owners=new Map(),workers=new Set();
 for(const [i,x] of a.assignments.entries()){
  const field=`agency.assignments.${i}`;
  if(!x||!active.has(x.role)||!profiles.get(x.agent)?.roles.includes(x.role)||!isText(x.worker)||!isText(x.basis)||x.provider!==active.get(x.role)?.name){add("agency-assignment",field,"Assign a registered specialist to an actual active provider with observed worker and basis");continue}
  if(owners.has(x.role))add("agency-duplicate",field,"One agent owner per active role");
  owners.set(x.role,x);workers.add(x.worker);
 }
 for(const role of new Set([...required,...active.keys()]))if(!owners.has(role))add("agency-required","agency.assignments","Missing assignment for "+role);
 if((a.mode==="single-agent"&&workers.size!==1)||(a.mode==="multi-agent"&&workers.size<2))add("agency-mode","agency.mode","Mode must match actual worker identities");
 const latest=new Map(),checks=new Map(list(record?.qa?.checks).map(c=>[c?.id,c]));
 for(const [i,h] of a.handoffs.entries()){
  const field=`agency.handoffs.${i}`,key=h?.fromRole+"->"+h?.toRole,previous=latest.get(key);
  if(!h||h.fromRole===h.toRole||!owners.has(h.fromRole)||!owners.has(h.toRole)||!["ready","hold","blocked"].includes(h.status)||!Number.isInteger(h.attempt)||h.attempt<1||h.attempt>3||h.attempt!==(previous?previous.attempt+1:1)||!validSHA(h.commit)||!isText(h.notes)||!Array.isArray(h.checkIds)||new Set(h.checkIds).size!==h.checkIds.length||h.checkIds.some(id=>!checks.has(id))){add("agency-handoff",field,"Handoff needs assigned roles, ordered attempt 1-3, source SHA, notes and existing check IDs");continue}
  if(previous?.status==="blocked")add("agency-blocked",field,"Blocked handoff must be escalated, not silently retried");
  latest.set(key,h);
 }
 if(stage==="release"){
  for(const h of latest.values())if(h.status!=="ready")add("agency-hold","agency.handoffs","Resolve or escalate held/blocked handoffs before release");
  const h=latest.get("engineering->verification"),commit=record?.qa?.commit;
  if(!h||h.status!=="ready"||h.commit!==commit||!h.checkIds.length||h.checkIds.some(id=>checks.get(id)?.status!=="pass"))add("agency-release-handoff","agency.handoffs","Engineering-to-verification handoff needs reviewed SHA and actual passing check references");
  const r=a.review,impl=owners.get("engineering"),reviewer=owners.get("verification"),independent=!!impl&&!!reviewer&&impl.worker!==reviewer.worker;
  if(!r||r.status!=="pass"||r.commit!==commit||!validSHA(commit)||r.independence!==(independent?"independent":"self")||!isText(r.notes)||!Array.isArray(r.checkIds)||!r.checkIds.length||new Set(r.checkIds).size!==r.checkIds.length||r.checkIds.some(id=>checks.get(id)?.status!=="pass"))add("agency-review","agency.review","Verification must state actual independence and link passing checks at the reviewed SHA; hold or missing evidence blocks release");
  if(!independent&&!list(record?.qa?.limitations).some(x=>isText(x)&&/independent/i.test(x)))add("agency-review-limit","qa.limitations","Disclose unavailable independent verification");
 }
 return issues;
}
