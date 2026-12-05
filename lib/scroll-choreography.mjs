// Original optional scroll choreography primitives. No DOM, CSS, assets or animation library.
const unit=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1;
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const id=x=>typeof x==='string'&&x.trim().length>0;
const freeze=x=>Object.freeze(x);
const unique=x=>new Set(x).size===x.length;
const ascending=xs=>xs.every((v,i)=>i===0||v.at>xs[i-1].at);
export function compileChoreography({beats,tracks=[]}={}){
 if(!Array.isArray(beats)||beats.length<2||beats.length>100||beats.some(b=>!id(b?.id)||!unit(b?.at))||!unique(beats.map(b=>b.id))||beats[0].at!==0||!ascending(beats))throw new TypeError('Beats need unique IDs and ordered positions starting at zero');
 if(!Array.isArray(tracks)||tracks.length>8||tracks.some(t=>!id(t?.id))||!unique(tracks.map(t=>t.id)))throw new TypeError('Use up to eight unique actor tracks');
 const compiled=tracks.map(t=>{
  const ks=t.keyframes;
  if(!['fixed','intentional-scale'].includes(t.sizePolicy)||!Array.isArray(ks)||ks.length<2||ks.length>100||ks.some(k=>!unit(k?.at)||!finite(k?.x)||!finite(k?.y)||!unit(k?.opacity)||!finite(k?.scale)||k.scale<=0||(t.sizePolicy==='fixed'&&k.scale!==1))||ks[0].at!==0||ks.at(-1).at!==1||!ascending(ks))throw new TypeError('Invalid actor track '+t.id);
  return freeze({id:t.id,sizePolicy:t.sizePolicy,keyframes:freeze(ks.map(k=>freeze({at:k.at,x:k.x,y:k.y,opacity:k.opacity,scale:k.scale})))});
 });
 return freeze({beats:freeze(beats.map(b=>freeze({id:b.id,at:b.at}))),tracks:freeze(compiled)});
}
export function sampleChoreography(c,progress,{reducedMotion=false}={}){
 const p=Math.max(0,Math.min(1,finite(progress)?progress:0));
 const beat=c.beats.findLast(b=>b.at<=p);
 if(reducedMotion)return {progress:p,beatId:beat.id,mode:'static',actors:[]};
 const lerp=(a,b,t)=>a+(b-a)*t;
 const actors=c.tracks.map(track=>{
  const ks=track.keyframes;const i=Math.min(ks.length-2,ks.findLastIndex(k=>k.at<=p));const a=ks[i],b=ks[i+1],t=(p-a.at)/(b.at-a.at);
  return {id:track.id,x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),opacity:lerp(a.opacity,b.opacity,t),scale:lerp(a.scale,b.scale,t)};
 });
 return {progress:p,beatId:beat.id,mode:'animated',actors};
}
// Event-driven shared read/write queue; host owns listeners, visibility and geometry invalidation.
export function createFrameCoordinator({requestFrame,cancelFrame}={}){
 if(typeof requestFrame!=='function'||typeof cancelFrame!=='function')throw new TypeError('Supply frame scheduling functions');
 const subscribers=new Set();let pending=null,paused=false,disposed=false;
 const flush=()=>{pending=null;if(paused||disposed)return;const snapshot=[...subscribers].map(s=>[s,s.read()]);for(const [s,value] of snapshot)if(!paused&&!disposed&&subscribers.has(s))s.write(value);};
 const invalidate=()=>{if(!disposed&&!paused&&pending===null&&subscribers.size)pending=requestFrame(flush);};
 const cancel=()=>{if(pending!==null)cancelFrame(pending);pending=null;};
 return {add(s){if(disposed||typeof s?.read!=='function'||typeof s?.write!=='function')throw new TypeError('Invalid subscriber or disposed coordinator');subscribers.add(s);return ()=>{subscribers.delete(s);if(!subscribers.size)cancel();};},invalidate,pause(){paused=true;cancel();},resume(){if(disposed)return;paused=false;invalidate();},dispose(){disposed=true;cancel();subscribers.clear();}};
}
