import fs from 'node:fs';
import {suggestAgency} from '../../lib/agency-contract.mjs';
import {requiredRoles} from '../../lib/plugin-orchestration.mjs';
export function attachRoutingFixture(record){
 const names={orchestration:'lazarus-execution',engineering:'manual-engineering',verification:'manual-verification',repository:'git-cli','visual-review':'lazarus-anti-generic',mobile:'lazarus-mobile-integrity',typography:'lazarus-type-director',voice:'lazarus-voice-director',reference:'lazarus-reference-atlas',scroll:'lazarus-scroll-director',database:'database-native',deployment:'deployment-native'};
 record.orchestrationVersion=1;
 record.skills=requiredRoles(record).map(role=>({name:names[role],role,status:'manual',reason:'Synthetic fixture',basis:'Synthetic test route, not real execution evidence',actions:[{kind:'read',target:record.project.repository}]}));
 const registry=JSON.parse(fs.readFileSync(new URL('../../data/agent-registry.json',import.meta.url)));
 record.agency={version:1,mode:'single-agent',assignments:suggestAgency(record,registry,requiredRoles(record)).map(x=>({role:x.role,agent:x.recommended,provider:record.skills.find(s=>s.role===x.role).name,worker:'fixture-worker',basis:'Synthetic fixture only'})),handoffs:[],review:null};
 return record;
}
