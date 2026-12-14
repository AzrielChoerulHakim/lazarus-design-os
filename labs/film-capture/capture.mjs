import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
const server=spawn('python3',['-m','http.server','8765'],{stdio:'ignore'});
let browser;
try{
 await new Promise(r=>setTimeout(r,800));
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 await fs.mkdir('capture/brand',{recursive:true});
 await fs.mkdir('capture/site',{recursive:true});
 // Exact renderer, points and Three.js from the pinned public Lazarus Dev source.
 const index=await fs.readFile('studio/index.html','utf8');
 const shape=JSON.parse(index.match(/const shape=(\[\[.*?\]\]);/)[1]);
 const page=await browser.newPage({viewport:{width:680,height:680},deviceScaleFactor:1});
 await page.goto('http://127.0.0.1:8765/studio/assets/brand/favicon.svg');
 await page.goto('about:blank');
 await page.setContent('<style>html,body{margin:0;background:transparent}#host{width:680px;height:680px}canvas{display:block}</style><div id="host"></div>');
 await page.addScriptTag({url:'http://127.0.0.1:8765/studio/assets/vendor/three.min.js'});
 await page.addScriptTag({url:'http://127.0.0.1:8765/studio/assets/ascension.js'});
 await page.evaluate(points=>{window.engine=createAscension(points);if(!engine)throw Error('WebGL init failed')},shape);
 for(let i=0;i<105;i++){
  const u=i/104;
  const p=.09+.79*Math.sin(Math.PI*u);
  const data=await page.evaluate(({u,p})=>{if(!engine.render(document.getElementById('host'),p,.55*Math.sin(u*Math.PI*2),.28*Math.sin(u*Math.PI),'hero'))throw Error('WebGL render failed');return document.querySelector('canvas').toDataURL('image/png').split(',')[1]},{u,p});
  await fs.writeFile('capture/brand/'+String(i).padStart(3,'0')+'.png',Buffer.from(data,'base64'));
 }
 await page.close();
 const web=await browser.newPage({viewport:{width:1440,height:810},deviceScaleFactor:1,reducedMotion:'reduce'});
 await web.goto('http://127.0.0.1:8765/portfolio/index.html',{waitUntil:'networkidle'});
 await web.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0);});
 await web.waitForTimeout(500);
 // Capture top plus named sections without altering original site.
 await web.screenshot({path:'capture/site/cover.png'});
 for(const id of ['profil','pengalaman','pendidikan']){
  await web.locator('#'+id).scrollIntoViewIfNeeded();
  await web.waitForTimeout(300);
  await web.screenshot({path:'capture/site/'+id+'.png'});
 }
 await fs.copyFile('studio/assets/brand/favicon.svg','capture/favicon.svg');
 console.log('Captured 105 source-rendered 3D frames and portfolio.');
}finally{await browser?.close();server.kill();}
