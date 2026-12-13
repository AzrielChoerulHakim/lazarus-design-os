// Normative identity lock, independent of the editable catalogue metadata.
// Changes to these IDs, display names, routes, repositories, previews or order require owner approval.
// The first public entry is Storybook Kartun; foreshore is its retained legacy gallery key and route.
export const LOCKED_DIRECTIONS = Object.freeze([
  ["foreshore", "Storybook Kartun", "AzrielChoerulHakim/LAZARUS_StorybookCartoon", "https://lazarus-foreshore.vercel.app/"],
  ["halfmile", "Halfmile", "AzrielChoerulHakim/LAZARUS_Halfmile", "https://lazarus-halfmile.vercel.app/"],
  ["ninth-meridian", "Ninth Meridian", "AzrielChoerulHakim/LAZARUS_Ninthmeridian", "https://lazarus-ninthmeridian.vercel.app/"],
  ["cullet", "Cullet", "AzrielChoerulHakim/LAZARUS_Cullet", "https://lazarus-cullet.vercel.app/"],
  ["mode", "MØDE", "AzrielChoerulHakim/LAZARUS_Mode", "https://lazarus-mode.vercel.app/"],
  ["pencil-sketch", "Pencil Sketch Loader", "AzrielChoerulHakim/LAZARUS_Pencilsketchloader", "https://lazarus-pencilsketchloader.vercel.app/"],
  ["orbit-timeline", "Orbit Timeline", "AzrielChoerulHakim/LAZARUS_Orbittimeline", "https://lazarus-orbittimeline.vercel.app/"]
].map(([id,name,repository,preview],i)=>Object.freeze({id,name,order:i+1,route:'desain/'+id+'.html',repository,preview})));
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
    else {
      for(const key of ['character','mechanism','use','fallback'])if(!nonempty(actual[key]))errors.push('Missing '+key+' for '+expected.id);
      if(!/^[a-f0-9]{40}$/.test(actual.revision||''))errors.push('Missing pinned demo revision for '+expected.id);
    }
  }
  return errors;
}
