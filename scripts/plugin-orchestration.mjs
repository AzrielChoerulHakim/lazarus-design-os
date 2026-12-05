#!/usr/bin/env node
import fs from 'node:fs';
import {suggestRoutes,validateOrchestration,validateRoutingRegistry} from '../lib/plugin-orchestration.mjs';
try{
 const registry=JSON.parse(fs.readFileSync(new URL('../data/plugin-routes.json',import.meta.url),'utf8'));
 const errors=validateRoutingRegistry(registry);if(errors.length)throw Error(errors.join('; '));
 const [cmd,file,...rest]=process.argv.slice(2);
 if(cmd==='catalog'&&!file)console.log(JSON.stringify(registry,null,2));
 else if(['suggest','check'].includes(cmd)&&file&&!rest.length){
  if(fs.statSync(file).size>1024*1024)throw Error('Record exceeds 1 MiB');
  const record=JSON.parse(fs.readFileSync(file,'utf8'));
  if(cmd==='suggest')console.log(JSON.stringify(suggestRoutes(record,registry),null,2));
  else{const issues=validateOrchestration(record,registry);console.log(JSON.stringify({status:issues.length?'incomplete':'complete',scope:'Documentary routing only; no installed capability or permission certification',issues},null,2));process.exitCode=issues.length?1:0;}
 }else if(!cmd||cmd==='--help')console.log('Usage: plugin-orchestration.mjs catalog | suggest EXECUTION_PLAN | check EXECUTION_PLAN');
 else throw Error('Invalid command');
}catch(e){console.error('Plugin Orchestration: '+e.message);process.exitCode=2;}
