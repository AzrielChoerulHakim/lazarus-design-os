import test from 'node:test';
import assert from 'node:assert/strict';
import {createMobileReview,validateMobileReview,MOBILE_STATE_IDS} from '../lib/mobile-integrity-contract.mjs';
import {attachMobileFixture} from './fixtures/mobile.mjs';
const fixture=()=>attachMobileFixture({screenshots:[]});
const has=(r,c,opts)=>validateMobileReview(r,opts).some(e=>e.code===c);
test('blank and malformed mobile reviews fail, valid scoped coverage passes',()=>{
 for(const r of [null,{}, {mobile:createMobileReview()}, {mobile:{...createMobileReview(),states:[null]}}])assert.ok(validateMobileReview(r).length);
 assert.deepEqual(validateMobileReview(fixture()),[]);
});
test('every affected section at both widths is required; generic hero screenshot cannot substitute',()=>{
 const r=fixture();r.mobile.inspections.pop();assert.ok(has(r,'mobile-coverage'));
 const s=fixture();s.mobile.inspections[0].path=s.mobile.inspections[1].path;assert.ok(has(s,'mobile-evidence'));
 const u=fixture();u.mobile.inspections[0].status='fail';assert.ok(has(u,'mobile-failed'));
});
test('all interaction states and landscape are mandatory, with matching state evidence',()=>{
 const r=fixture();assert.equal(r.mobile.states.length,MOBILE_STATE_IDS.length*2+1);
 r.mobile.states.pop();assert.ok(has(r,'mobile-state'));
 const s=fixture();s.mobile.states[0].path=s.mobile.states[1].path;assert.ok(has(s,'mobile-evidence'));
 const u=fixture();u.mobile.states[0].status='not-tested';assert.ok(has(u,'mobile-failed'));
});
test('physical device limitations must be disclosed',()=>{const r=fixture();r.mobile.device.limitations='';assert.ok(has(r,'mobile-device'));});
test('full design reuses existing inspection ledger and blocks missing section',()=>{
 const design={mobile:{sections:['one']},qa:{mobileInspections:[320,390].map(width=>({section:'one',width,path:'qa/one-'+width+'.png',status:'pass',notes:'Fixture'}))}};
 const r=attachMobileFixture({screenshots:[]},design);assert.deepEqual(validateMobileReview(r,{design}),[]);
 design.mobile.sections.push('two');assert.ok(has(r,'mobile-coverage',{design}));
});
