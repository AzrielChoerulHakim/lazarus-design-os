// Normative identity lock, independent of the editable catalogue metadata.
// Changes to these IDs, display names, routes or order require owner approval.
export const LOCKED_DIRECTIONS = Object.freeze([
  ['foreshore', 'Foreshore'],
  ['halfmile', 'Halfmile'],
  ['ninth-meridian', 'Ninth Meridian'],
  ['cullet', 'Cullet'],
  ['mode', 'MØDE'],
  ['pencil-sketch', 'Pencil Sketch Loader'],
  ['orbit-timeline', 'Orbit Timeline']
].map(([id,name],i)=>Object.freeze({id,name,order:i+1,route:'desain/'+id+'.html'})));
export const DIRECTION_IDS = Object.freeze(LOCKED_DIRECTIONS.map(d=>d.id));
export function validateDirectionCatalogue(catalogue) {
  const errors=[];
  const nonempty=x=>typeof x==='string'&&x.trim().length>0;
  if(!catalogue||catalogue.schemaVersion!==1||!Array.isArray(catalogue.directions))return ['Invalid catalogue schema'];
  const source=catalogue.source;
  if(source?.repository!=='AzrielChoerulHakim/lazarusdev'||source?.landingPath!=='index.html'||source?.section!=='desain'||!/^[a-f0-9]{40}$/.test(source?.commit||'')||source?.site!=='https://azrielchoerulhakim.github.io/lazarusdev/')errors.push('Catalogue provenance must identify the pinned Lazarus Dev source');
  if(catalogue.directions.length!==LOCKED_DIRECTIONS.length)errors.push('Catalogue must contain exactly seven official directions');
  for(const [i,expected] of LOCKED_DIRECTIONS.entries()){
    const actual=catalogue.directions[i];
    if(!actual||Object.entries(expected).some(([k,v])=>actual[k]!==v))errors.push('Locked identity, order or route mismatch: '+expected.id);
    else for(const key of ['character','mechanism','use','fallback'])if(!nonempty(actual[key]))errors.push('Missing '+key+' for '+expected.id);
  }
  return errors;
}
