#!/usr/bin/env node
// Optional Playwright probe: observed geometry + screenshots, never aesthetic approval.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspectMobileGeometry, stableSizeFindings, geometryFindings } from '../lib/mobile-geometry.mjs';

const argv = process.argv.slice(2);
if (!argv.length || argv.includes('--help')) {
  console.log('Usage: node scripts/mobile-visual-audit.mjs <http(s)://site|file:///page> [--output directory]');
  console.log('Mark reading content data-lazarus-critical and decorative objects data-lazarus-decoration.');
  process.exit(argv.length ? 0 : 2);
}
const target = argv.shift();
let out = 'screenshots/mobile-visual-audit';
while (argv.length) {
  const opt = argv.shift();
  if (opt !== '--output' || !argv.length) throw new Error('Only --output directory is supported.');
  out = argv.shift();
}
const url = /^https?:\/\/|^file:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
fs.mkdirSync(out, { recursive: true });
let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Install Playwright and Chromium first: npm install --no-save playwright && npx playwright install chromium'); process.exit(2); }

const targets = [{ width: 320, height: 700 }, { width: 390, height: 844 }, { width: 640, height: 900 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }, { width: 844, height: 390, short: true }];
const browser = await chromium.launch({ headless: true });
const report = { url, generatedAt: new Date().toISOString(), scope: 'Geometry hints, reduced-motion baseline and bounded normal-motion scroll sampling; manual inspection and interaction tests are still mandatory.', viewports: [], errors: [] };
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  for (const viewport of targets) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    const observed = await page.evaluate(inspectMobileGeometry);
    const label = viewport.short ? 'short-844x390' : String(viewport.width);
    const screenshot = path.join(out, label + '.png');
    await page.screenshot({ path: screenshot, fullPage: true, animations: 'disabled' });
    const sectionShots = [];
    if ([320, 390].includes(viewport.width) && !viewport.short) {
      const sectionList = page.locator('[data-lazarus-section]');
      for (let i = 0; i < await sectionList.count(); i++) {
        const item = sectionList.nth(i);
        const name = (await item.getAttribute('data-lazarus-section') || String(i)).replace(/[^a-z0-9_-]+/gi, '-').slice(0, 60);
        const imagePath = path.join(out, label + '-section-' + i + '-' + name + '.png');
        await item.screenshot({ path: imagePath, animations: 'disabled', timeout: 15000 });
        sectionShots.push({ section: name, path: imagePath });
      }
    }
    const errors = geometryFindings(observed);
    const normalSamples=[];
    if([320,390].includes(viewport.width)&&!viewport.short){
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
      await page.evaluate(async()=>{if(document.fonts?.ready)await document.fonts.ready;});
      for(const progress of [0,0.5,1,0.5,0]){
        await page.evaluate(p=>window.scrollTo({top:p*Math.max(0,document.documentElement.scrollHeight-innerHeight),behavior:'instant'}),progress);
        await page.waitForTimeout(100);
        const sample=await page.evaluate(inspectMobileGeometry);
        const shot=path.join(out,label+'-normal-'+normalSamples.length+'.png');
        await page.screenshot({path:shot,animations:'allow'});
        normalSamples.push({...sample,progress,screenshot:shot});
        errors.push(...geometryFindings(sample).map(e=>'Normal motion at '+progress+': '+e));
      }
      errors.push(...stableSizeFindings(normalSamples).map(e=>'Stable object '+e.id+': '+e.reason));
      await page.emulateMedia({reducedMotion:'reduce'});
    }
    if (errors.length) report.errors.push({ viewport: label, errors });
    report.viewports.push({ ...viewport, screenshot, sectionShots, ...observed, normalSamples, status: errors.length ? 'needs-fix' : 'manual-review-required' });
  }
} finally { await browser.close(); }
const reportFile = path.join(out, 'audit-report.json');
fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ report: reportFile, viewportCount: report.viewports.length, flaggedViewports: report.errors.length, manualReviewRequired: true }, null, 2));
process.exitCode = report.errors.length ? 1 : 0;
