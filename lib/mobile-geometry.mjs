// This function is serialized into the browser by Playwright. No closure dependencies.
export function inspectMobileGeometry(){
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
 const visible=e=>{for(let p=e;p&&p.nodeType===1;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||Number(s.opacity)===0)return false;}const r=rect(e);return r.width>0&&r.height>0;};
 const name=e=>e.getAttribute('data-lazarus-critical')||e.getAttribute('data-lazarus-decoration')||e.getAttribute('data-lazarus-stable')||e.id||e.tagName.toLowerCase();
 const allCritical=[...document.querySelectorAll('[data-lazarus-critical]')];
 const critical=allCritical.filter(visible),decorations=[...document.querySelectorAll('[data-lazarus-decoration]')].filter(visible);
 const hidden=allCritical.filter(e=>!visible(e)).map(name);
 const collisions=[],clipped=[],occluded=[],criticalOverlap=[];
 const area=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y));
 const ratio=(a,b)=>area(a,b)/Math.max(1,a.width*a.height);
 for(const c of critical){
  const a=rect(c);
  for(const d of decorations)if(!c.contains(d)&&!d.contains(c)&&ratio(a,rect(d))>0.03)collisions.push({critical:name(c),decoration:name(d),coveredRatio:+ratio(a,rect(d)).toFixed(3)});
  if((c.clientWidth>0&&c.scrollWidth>c.clientWidth+2)||(c.clientHeight>0&&c.scrollHeight>c.clientHeight+2))clipped.push({element:name(c),reason:'own scroll dimensions'});
  if(a.x<-2||a.right>innerWidth+2)clipped.push({element:name(c),reason:'outside viewport horizontally'});
  for(let p=c.parentElement;p&&p!==document.documentElement;p=p.parentElement){
   const s=getComputedStyle(p),b=rect(p);
   // Scrollable containers are not automatically clipping failures; inspect their actual accessibility separately.
   const clipX=['hidden','clip'].includes(s.overflowX),clipY=['hidden','clip'].includes(s.overflowY);
   if((clipX&&(a.x<b.x-2||a.right>b.right+2))||(clipY&&(a.y<b.y-2||a.bottom>b.bottom+2)))clipped.push({element:name(c),reason:'clipping ancestor '+name(p)});
  }
  if(c.matches('a[href],button,input,select,textarea,[role="button"]')){
   const x=(a.x+a.right)/2,y=(a.y+a.bottom)/2;
   if(x>=0&&x<innerWidth&&y>=0&&y<innerHeight){const hit=document.elementFromPoint(x,y);if(hit&&!c.contains(hit)&&!hit.contains(c))occluded.push({element:name(c),by:name(hit)});}
  }
 }
 for(let i=0;i<critical.length;i++)for(let j=i+1;j<critical.length;j++){const a=critical[i],b=critical[j];if(a.contains(b)||b.contains(a))continue;const ar=rect(a),br=rect(b);if(Math.max(ratio(ar,br),ratio(br,ar))>0.03)criticalOverlap.push({first:name(a),second:name(b)});}
 const stable=[...document.querySelectorAll('[data-lazarus-stable]')].map(e=>({id:e.getAttribute('data-lazarus-stable'),visible:visible(e),...rect(e)}));
 const documentWidth=Math.max(document.documentElement.scrollWidth,document.body?.scrollWidth||0);
 const sections=[...document.querySelectorAll('[data-lazarus-section]')].map((e,i)=>({selector:'[data-lazarus-section]',index:i,name:e.getAttribute('data-lazarus-section')||e.id||'section-'+i}));
 return {width:innerWidth,height:innerHeight,scrollY,documentWidth,horizontalOverflow:documentWidth>innerWidth+2,criticalCount:critical.length,decorationCount:decorations.length,collisions,clipped,hidden,occluded,criticalOverlap,stable,sections};
}
// Intentional scale changes should not be marked stable. Compare samples within ONE viewport/motion mode.
export function stableSizeFindings(samples,tolerance=2){
 const findings=[],seen=new Map();
 for(const sample of samples){
  const ids=new Set();
  for(const item of sample.stable||[]){
   if(!item.id||ids.has(item.id)){findings.push({id:item.id,reason:'missing or duplicate stable marker'});continue;}
   ids.add(item.id);
   if(!item.visible)continue;
   if(!seen.has(item.id))seen.set(item.id,{minW:item.width,maxW:item.width,minH:item.height,maxH:item.height});
   else{const s=seen.get(item.id);s.minW=Math.min(s.minW,item.width);s.maxW=Math.max(s.maxW,item.width);s.minH=Math.min(s.minH,item.height);s.maxH=Math.max(s.maxH,item.height);}
  }
 }
 for(const [id,s] of seen)if(s.maxW-s.minW>tolerance||s.maxH-s.minH>tolerance)findings.push({id,reason:'size drift',widthDelta:s.maxW-s.minW,heightDelta:s.maxH-s.minH});
 return findings;
}
export function geometryFindings(observed){
 return [...(observed.horizontalOverflow?['Document wider than viewport']:[]),...observed.collisions.map(c=>'Decorative overlap: '+c.critical+'/'+c.decoration),...observed.clipped.map(c=>'Potential clipping: '+c.element+' ('+c.reason+')'),...observed.hidden.map(id=>'Hidden marked critical: '+id),...observed.occluded.map(c=>'Occluded control: '+c.element+'/'+c.by),...observed.criticalOverlap.map(c=>'Critical overlap: '+c.first+'/'+c.second)];
}
