import {createMobileReview,MOBILE_STATE_IDS,MOBILE_WIDTHS} from '../../lib/mobile-integrity-contract.mjs';
export function attachMobileFixture(report,design=null){
 const m=createMobileReview();m.device={mode:'emulated',details:'Synthetic test browser',limitations:'Physical devices not tested; fixture only'};
 if(!design){
  m.sections=['opening','contact'];
  m.inspections=m.sections.flatMap(section=>MOBILE_WIDTHS.map(width=>({section,width,path:'qa/fixture-'+section+'-'+width+'.png',status:'pass',notes:'Synthetic fixture only'})));
 }
 for(const r of design?design.qa.mobileInspections:m.inspections)report.screenshots.push({width:r.width,height:700,surface:r.section,path:r.path});
 m.states=MOBILE_WIDTHS.flatMap(width=>MOBILE_STATE_IDS.map(id=>({id,width,path:'qa/state-'+width+'-'+id+'.png',status:'pass',notes:'Synthetic fixture only'})));
 m.states.push({id:'landscape',width:844,path:'qa/state-landscape.png',status:'pass',notes:'Synthetic fixture only'});
 for(const r of m.states)report.screenshots.push({width:r.width,height:r.id==='landscape'?390:700,surface:'/',state:r.id,path:r.path});
 report.mobile=m;return report;
}
