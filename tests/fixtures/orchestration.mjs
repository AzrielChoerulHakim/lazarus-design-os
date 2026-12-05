import {requiredRoles} from '../../lib/plugin-orchestration.mjs';
export function attachRoutingFixture(record){
 const names={orchestration:'lazarus-execution',engineering:'manual-engineering',verification:'manual-verification',repository:'git-cli','visual-review':'lazarus-anti-generic',mobile:'lazarus-mobile-integrity',typography:'lazarus-type-director',voice:'lazarus-voice-director',reference:'lazarus-reference-atlas',scroll:'lazarus-scroll-director',database:'database-native',deployment:'deployment-native'};
 record.orchestrationVersion=1;
 record.skills=requiredRoles(record).map(role=>({name:names[role],role,status:'manual',reason:'Synthetic fixture',basis:'Synthetic test route, not real execution evidence',actions:[{kind:'read',target:record.project.repository}]}));
 return record;
}
