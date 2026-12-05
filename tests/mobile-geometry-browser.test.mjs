import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { inspectMobileGeometry, stableSizeFindings, geometryFindings } from '../lib/mobile-geometry.mjs';
test('browser detects actual clipped and occluded controls, hidden content and critical intersections',async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:320,height:700},hasTouch:true});
  await page.setContent('<style>body{margin:0}.clip{position:relative;width:150px;height:40px;overflow:hidden}.child{position:absolute;left:120px;top:0;width:90px;height:30px}.cover{position:absolute;left:0;top:100px;width:120px;height:40px;z-index:5;background:black}.tap{position:absolute;left:0;top:100px;width:120px;height:40px}.overlap{position:absolute;left:60px;top:110px;width:100px;height:40px}.hidden{opacity:0}</style><div class="clip"><span class="child" data-lazarus-critical="clipped">clipped</span></div><button class="tap" data-lazarus-critical="tap">Tap</button><div class="overlap" data-lazarus-critical="overlap">Overlap</div><div class="cover"></div><div class="hidden"><p data-lazarus-critical="hidden">Hidden</p></div>');
  const result=await page.evaluate(inspectMobileGeometry);
  assert.ok(result.clipped.some(x=>x.element==='clipped'&&x.reason.includes('ancestor')));
  assert.ok(result.occluded.some(x=>x.element==='tap'));
  assert.ok(result.hidden.includes('hidden'));
  assert.ok(result.criticalOverlap.some(x=>x.first==='tap'&&x.second==='overlap'));
  assert.ok(geometryFindings(result).length>=4);
 }finally{await browser.close();}
});
test('sampled visual size drift is detected only inside a single viewport',async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.setContent('<div data-lazarus-stable="character" style="width:80px;height:80px;background:#333"></div>');
  const before=await page.evaluate(inspectMobileGeometry);
  await page.locator('[data-lazarus-stable]').evaluate(e=>e.style.transform='scale(1.5)');
  const after=await page.evaluate(inspectMobileGeometry);
  assert.deepEqual(stableSizeFindings([before,before]),[]);
  assert.ok(stableSizeFindings([before,after]).some(x=>x.id==='character'&&x.widthDelta>2));
 }finally{await browser.close();}
});
