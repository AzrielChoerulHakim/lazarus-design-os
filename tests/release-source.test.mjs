import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {verifyReleaseSource,githubIdentity,verifiedArtifact} from '../lib/release-source.mjs';
import {validateEngineering,createEngineeringRecord} from '../lib/engineering-contract.mjs';
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'release-source-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const git=(...a)=>execFileSync('git',['-C',root,...a],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const write=(p,v)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),v);};
 git('init');git('config','user.name','Test');git('config','user.email','test@example.invalid');git('remote','add','origin','https://github.com/owner/client.git');
 write('index.html','base');write('old.js','old');write('qa/tracked.json','original');git('add','.');git('commit','-m','base');const base=git('rev-parse','HEAD');
 write('index.html','reviewed');git('add','index.html');git('commit','-m','reviewed');const reviewed=git('rev-parse','HEAD');
 write('qa/check.txt','synthetic proof');write('execution-plan.json','{}');
 const record={project:{repository:'owner/client',baseCommit:base},task:{type:'bugfix',surfaces:['ui'],paths:['index.html']},delivery:{mode:'branch'},qa:{commit:reviewed}};
 const evidence=new Set(['qa/check.txt','execution-plan.json']);
 const check=()=>verifyReleaseSource(root,record,evidence);
 return {root,git,write,record,evidence,check};
}
test('clean reviewed source and new report artifacts pass; wrong origin and push URL fail',t=>{const f=fixture(t);assert.equal(f.check().reviewed,f.record.qa.commit);f.git('remote','set-url','origin','https://github.com/owner/other.git');assert.throws(f.check,/Origin repository/);f.git('remote','set-url','origin','https://github.com/owner/client.git');f.git('remote','set-url','--push','origin','git@github.com:owner/other.git');assert.throws(f.check,/push target/);});
test('rename checks both sides; evidence never exempts committed out-of-scope changes',t=>{const f=fixture(t);f.git('mv','old.js','new.js');f.git('commit','-m','rename');f.record.qa.commit=f.git('rev-parse','HEAD');f.record.task.paths.push('new.js');assert.throws(f.check,/old.js/);});
test('staged change masked by worktree restoration is still rejected',t=>{const f=fixture(t);f.write('index.html','staged');f.git('add','index.html');f.write('index.html','reviewed');assert.throws(f.check,/Changes since reviewed commit/);});
test('tracked QA runtime-like files and aliases are not post-review exemptions',t=>{const f=fixture(t);f.write('qa/tracked.json','changed');f.evidence.add('qa/tracked.json');assert.throws(f.check,/Changes since reviewed commit/);f.write('qa/tracked.json','original');f.evidence.delete('qa/tracked.json');fs.symlinkSync(path.join(f.root,'index.html'),path.join(f.root,'qa/alias.txt'));f.evidence.add('qa/alias.txt');assert.throws(f.check,/unsafe artifact/);});
test('reviewed SHA must be on current history; hidden index flags block',t=>{const f=fixture(t);f.git('update-index','--assume-unchanged','index.html');assert.throws(f.check,/assume-unchanged/);f.git('update-index','--no-assume-unchanged','index.html');f.git('checkout','--detach',f.record.project.baseCommit);assert.throws(f.check,/ancestor of current HEAD/);});
test('GitHub identity parsing does not confuse lookalike domains',()=>{assert.equal(githubIdentity('git@github.com:Owner/Client.git'),'owner/client');assert.equal(githubIdentity('https://github.com/Owner/Client.git'),'owner/client');assert.equal(githubIdentity('https://github.com.evil.test/owner/client'),null);});
const plan=()=>{const sha='a'.repeat(40);const r={project:{baseCommit:sha},task:{type:'bugfix',surfaces:['ui']},qa:{commit:'b'.repeat(40)},engineering:createEngineeringRecord()};Object.assign(r.engineering,{risks:[{risk:'Synthetic risk',mitigation:'Synthetic mitigation'}],rollback:{sourceCommit:sha,procedure:'Revert reviewed change',trigger:'Regression',dataRecovery:'No data changes'},regression:{mode:'existing-regression',reason:'Fixture existing regression',evidence:'qa/check.txt'},commands:[{command:'node --test fixture',commit:r.qa.commit,environment:'Synthetic Node',outcome:'pass',exitCode:0,evidence:'qa/check.txt'}],security:{notes:'Synthetic security review',evidence:'qa/check.txt'}});return r;};
test('engineering records fail closed on missing risks, stale commands, untested regression and absent deployment evidence',()=>{const r=plan();assert.deepEqual(validateEngineering(r,{stage:'release'}).issues,[]);r.engineering.commands[0].commit='x';assert.ok(validateEngineering(r,{stage:'release'}).issues.some(i=>i.code==='engineering-command'));r.engineering.regression.mode='not-applicable';assert.ok(validateEngineering(r).issues.some(i=>i.code==='engineering-regression'));r.task.surfaces.push('deployment');assert.ok(validateEngineering(r).issues.some(i=>i.code==='engineering-deployment'));});

test('committed QA files cannot disguise out-of-scope source changes',t=>{const f=fixture(t);f.git('add','qa/check.txt');f.git('commit','-m','proof');f.record.qa.commit=f.git('rev-parse','HEAD');assert.throws(f.check,/Out-of-scope reviewed changes: qa\/check.txt/);});
