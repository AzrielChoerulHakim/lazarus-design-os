#!/usr/bin/env node
import fs from 'node:fs';
import { createTypographyPlan,validateTypographyCatalogue,suggestGrammars,validateTypographyPlan } from '../lib/typography-engine.mjs';
try{
 const catalogue=JSON.parse(fs.readFileSync(new URL('../data/typography-grammars.json',import.meta.url),'utf8'));
 if(validateTypographyCatalogue(catalogue).length)throw Error('Invalid catalogue');
 const [cmd,arg,...rest]=process.argv.slice(2);
 if(cmd==='catalog'&&!arg)console.log(JSON.stringify(catalogue,null,2));
 else if(cmd==='suggest'&&arg&&!rest.length)console.log(JSON.stringify(suggestGrammars(catalogue,arg.split(',')),null,2));
 else if(cmd==='template'&&!arg)console.log(JSON.stringify(createTypographyPlan(),null,2));
 else if(cmd==='check'&&arg&&!rest.length){
  if(fs.statSync(arg).size>1024*1024)throw Error('Design record exceeds 1 MiB');
  const d=JSON.parse(fs.readFileSync(arg,'utf8')),issues=validateTypographyPlan(d?.typography?.grammarPlan,{catalogue,typography:d?.typography});
  console.log(JSON.stringify({status:issues.length?'incomplete':'complete',scope:'Decision completeness only; render QA required',issues},null,2));process.exitCode=issues.length?1:0;
 }else if(!cmd||cmd==='--help')console.log('Usage: typography-engine.mjs catalog | suggest read,verify | template | check DESIGN_CONTRACT.json');
 else throw Error('Invalid command; see --help');
}catch(e){console.error('Typography Engine: '+e.message);process.exitCode=2;}
