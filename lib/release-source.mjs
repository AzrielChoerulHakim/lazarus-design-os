// Read-only Git verification, shared by the official execution release path.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
export const git=(root,...args)=>execFileSync('git',['--no-replace-objects','-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024});
const list=s=>s.split('\0').filter(Boolean);
const unique=a=>[...new Set(a)];
export const canonicalRecords=Object.freeze(['execution-plan.json','design-contract.json','reference-engineering-plan.json','scroll-plan.json']);
export const safeQAPath=p=>typeof p==='string'&&p.startsWith('qa/')&&!/[\\:\x00-\x1f\x7f]/.test(p)&&p.split('/').every(s=>s&&s!=='.'&&s!=='..'&&s.toLowerCase()!=='.git')&&/\.(md|txt|log|json|png|jpe?g|webp|pdf)$/i.test(p);
export function verifiedArtifact(root,relative){
 if(typeof relative!=='string'||(!canonicalRecords.includes(relative)&&!safeQAPath(relative)))throw Error('Unsafe release artifact: '+relative);
 const target=path.join(root,relative),real=fs.realpathSync(target);
 if(real!==target||!fs.statSync(real).isFile()||!fs.statSync(real).size)throw Error('Missing, empty or unsafe artifact: '+relative);
 return real;
}
export function githubIdentity(url){
 if(typeof url!=='string')return null;
 const m=url.trim().match(/^(?:https?:\/\/(?:[^/@\s]+@)?github\.com\/|ssh:\/\/git@github\.com\/|git@github\.com:)([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/i);
 return m?m[1].toLowerCase():null;
}
export function verifyReleaseSource(root,record,evidence){
 root=fs.realpathSync(root);
 if(fs.realpathSync(git(root,'rev-parse','--show-toplevel').trim())!==root)throw Error('Execution record must live at client repository root');
 const reviewed=record.qa.commit,base=record.project.baseCommit,head=git(root,'rev-parse','HEAD').trim();
 for(const sha of [base,reviewed])if(!/^[a-f0-9]{40}$/.test(sha)||git(root,'rev-parse',sha+'^{commit}').trim()!==sha)throw Error('Pinned commits unavailable');
 try{git(root,'merge-base','--is-ancestor',base,reviewed);git(root,'merge-base','--is-ancestor',reviewed,head);}catch{throw Error('Reviewed source must descend from baseline and be an ancestor of current HEAD');}
 if(record.delivery.mode!=='local'){
  let origin;try{origin=githubIdentity(git(root,'remote','get-url','origin'));}catch{}
  if(origin!==record.project.repository.toLowerCase())throw Error('Origin repository does not match declared project');
  let push;try{push=git(root,'remote','get-url','--push','--all','origin').trim().split(/\r?\n/).map(githubIdentity);}catch{}
  if(!push?.length||push.some(x=>x!==origin))throw Error('Origin push target does not match declared project');
 }
 const index=list(git(root,'ls-files','-v','-z'));
 if(index.some(p=>/^[a-zS] /.test(p)))throw Error('Cannot verify assume-unchanged or skip-worktree files; use a complete checkout');
 if(list(git(root,'ls-files','-u','-z')).length)throw Error('Unmerged index');
 const allowed=new Set(evidence);
 for(const p of allowed)verifiedArtifact(root,p);
 const diff=(...args)=>list(git(root,'diff','--no-ext-diff','--no-renames','--ignore-submodules=none','--name-only','-z',...args,'--'));
 const baselineChanges=diff(base,reviewed);
 // Never exempt committed changes from declared scope, even if they are evidence.
 const outside=baselineChanges.filter(p=>!record.task.paths.some(s=>s.endsWith('/')?p.startsWith(s):p===s));
 if(outside.length)throw Error('Out-of-scope reviewed changes: '+outside.join(', '));
 // Separate index, worktree and HEAD deltas prevent staged edits being masked by inverse worktree edits.
 const dirty=unique([...diff(reviewed,head),...diff('--cached',head),...diff(),...list(git(root,'ls-files','--others','--exclude-standard','-z'))]);
 const reviewedFiles=new Set(list(git(root,'ls-tree','-r','--name-only','-z',reviewed)));
 const exempt=p=>allowed.has(p)&&(canonicalRecords.includes(p)||safeQAPath(p)&&!reviewedFiles.has(p));
 const unexpected=dirty.filter(p=>!exempt(p));
 if(unexpected.length)throw Error('Changes since reviewed commit: '+unexpected.join(', '));
 return {head,reviewed,base,changed:baselineChanges};
}
