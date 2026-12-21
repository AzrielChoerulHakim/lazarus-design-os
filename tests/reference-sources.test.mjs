import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function run(...args) {
  return spawnSync(process.execPath, ['scripts/reference-engineering.mjs','sources',...args],
    {cwd:new URL('../',import.meta.url), encoding:'utf8'});
}
test('catalog separates discovery from selection and access',()=>{
  const result=run();
  assert.equal(result.status,0,result.stderr);
  const {sources,policy}=JSON.parse(result.stdout);
  assert.equal(new Set(sources.map(s=>s.url)).size,sources.length);
  assert.equal(sources.length,17);
  assert.ok(sources.every(s=>new URL(s.url).protocol==='https:' && s.question && s.jobs.length));
  assert.match(policy,/no reuse/i);
  assert.equal(sources.find(s=>s.url.includes('godly')).access,'unverified');
});
test('specific job first, stable ties, no duplicates or inaccessible defaults',()=>{
  const {sources}=JSON.parse(run('--jobs','layout,cta,layout').stdout);
  assert.equal(sources[0].url,'https://landdding.com');
  assert.equal(JSON.parse(run('--jobs','cta').stdout).sources[0].url,'https://cta.gallery');
  assert.equal(new Set(sources.map(s=>s.url)).size,sources.length);
  assert.ok(sources.every(s=>s.access==='public-page' && s.jobs.some(j=>['layout','cta'].includes(j))));
  assert.deepEqual(JSON.parse(run('--jobs','art').stdout).sources.map(s=>s.url),
    ['https://theinternetdesigns.com']);
});
test('invalid input cannot silently return the catalog',()=>{
  for(const args of [['--jobs'],['--jobs','cta,unknown'],['--jobs',''],['--job','cta']])
    assert.notEqual(run(...args).status,0);
});

test('UI questions route to the most specific checked reference',()=>{
  for (const [jobs,name,host] of [
    ['text','React Bits','reactbits.dev'],
    ['background,depth','Aceternity UI','ui.aceternity.com'],
    ['feedback','Motion Primitives','motion-primitives.com'],
    ['interaction','Cult UI','www.cult-ui.com'],
    ['interaction,feedback','Animate UI','animate-ui.com'],
    ['discovery','Libraries.dev','libraries.dev'],
  ]) {
    const result=run('--jobs',jobs);
    assert.equal(result.status,0,result.stderr);
    const [first]=JSON.parse(result.stdout).sources;
    assert.equal(first.name,name);
    assert.equal(new URL(first.url).hostname,host);
    assert.equal(first.access,'public-page');
    assert.match(first.checked,/^\d{4}-\d{2}-\d{2}$/);
  }
});
