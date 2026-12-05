// Filesystem checks used by both CLI gates; the pure contract remains dependency-free.
import fs from 'node:fs';
import path from 'node:path';
import { safeAuditScreenshot } from './anti-generic-contract.mjs';
export function verifyAuditArtifacts(root,report){
 const base=fs.realpathSync(root);
 for(const shot of report.screenshots){
  if(!safeAuditScreenshot(shot.path))throw new Error('Unsafe artifact: '+shot.path);
  const target=fs.realpathSync(path.join(base,shot.path));
  if(!target.startsWith(base+path.sep)||!fs.statSync(target).isFile()||fs.statSync(target).size<12)throw new Error('Missing, empty or unsafe artifact: '+shot.path);
  const header=Buffer.alloc(12),fd=fs.openSync(target,'r');
  try{fs.readSync(fd,header,0,12,0);}finally{fs.closeSync(fd);}
  const ext=path.extname(shot.path).toLowerCase();
  const png=header.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpg=header[0]===255&&header[1]===216&&header[2]===255;
  const webp=header.toString('ascii',0,4)==='RIFF'&&header.toString('ascii',8,12)==='WEBP';
  if(!(ext==='.png'?png:ext==='.webp'?webp:jpg))throw new Error('Screenshot format mismatch: '+shot.path);
 }
}
