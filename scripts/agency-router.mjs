#!/usr/bin/env node
import fs from 'node:fs';
import {requiredRoles} from '../lib/plugin-orchestration.mjs';
import {validateAgentRegistry,suggestAgency,validateAgency} from '../lib/agency-contract.mjs';
try {
 const registry=JSON.parse(fs.readFileSync(new URL('../data/agent-registry.json',import.meta.url)));
 const providers=JSON.parse(fs.readFileSync(new URL('../data/plugin-routes.json',import.meta.url)));
 const errors=validateAgentRegistry(registry,providers);
 if(errors.length)throw Error(errors.join('; '));
 const [cmd,file,...rest]=process.argv.slice(2);
 if(cmd==='catalog'&&!file)console.log(JSON.stringify(registry,null,2));
 else if(['suggest','check'].includes(cmd)&&file&&(!rest.length||(cmd==='check'&&rest.length===2&&rest[0]==='--stage'&&['plan','predeploy','release'].includes(rest[1])))){
  const record=JSON.parse(fs.readFileSync(file,'utf8')),required=requiredRoles(record);
  if(cmd==='suggest')console.log(JSON.stringify(suggestAgency(record,registry,required),null,2));
  else{const issues=validateAgency(record,registry,providers,{required,stage:rest[1]==='predeploy'?'release':rest[1]||'plan'});console.log(JSON.stringify({status:issues.length?'incomplete':'complete',scope:'Documentary ownership only; not an agent runtime or proof of independence',issues},null,2));process.exitCode=issues.length?1:0;}
 }else if(!cmd||cmd==='--help')console.log('Usage: agency-router.mjs catalog | suggest EXECUTION_PLAN | check EXECUTION_PLAN [--stage plan|predeploy|release]');
 else throw Error('Invalid command');
}catch(e){console.error('Agency Router: '+e.message);process.exitCode=2;}
