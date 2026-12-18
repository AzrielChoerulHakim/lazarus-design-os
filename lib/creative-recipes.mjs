// Optional research notes nested under existing canonical mechanisms.
// They cannot authorize code reuse, claim runtime validation, or add selections.
import { DIRECTION_IDS } from './visual-direction-lock.mjs';
const categories = ['scroll','motion','shader','spatial','typography','interaction'];
const nonempty = v => typeof v === 'string' && v.trim().length > 0;
export function validateCreativeRecipes(parents) {
  const errors = [], ids = new Set();
  for (const parent of parents) {
    if (!parent || !Object.hasOwn(parent,'engineeringRecipes')) continue;
    if (!Array.isArray(parent.engineeringRecipes) || !parent.engineeringRecipes.length) {
      errors.push(parent.id + ': engineeringRecipes must be a nonempty array'); continue;
    }
    for (const r of parent.engineeringRecipes) {
      const label = parent.id + '/' + (r?.id ?? 'missing');
      const fail = message => errors.push(label + ': ' + message);
      if (!r || typeof r !== 'object' || Array.isArray(r)) { fail('invalid recipe'); continue; }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(r.id ?? '') || ids.has(r.id)) fail('missing or duplicate recipe ID');
      ids.add(r.id);
      if (!categories.includes(r.category)) fail('unknown recipe category');
      for (const key of ['purpose','mechanism','dependencies','staticFallback','mobileStrategy','reducedMotion','avoidWhen','qa']) {
        if (!nonempty(r[key])) fail('missing ' + key);
      }
      if (!['low','medium','high'].includes(r.performanceCost)) fail('invalid qualitative cost estimate');
      if (!Array.isArray(r.compatibleDirections) || !r.compatibleDirections.length ||
          new Set(r.compatibleDirections).size !== r.compatibleDirections.length ||
          r.compatibleDirections.some(id => !DIRECTION_IDS.includes(id))) fail('unknown or duplicate direction hypothesis');
      let https = false;
      try { const u = new URL(r.source?.url); https = u.protocol === 'https:' && !!u.hostname && !u.username && !u.password; } catch {}
      if (!https || !nonempty(r.source?.revision) || !nonempty(r.source?.license) ||
          r.source?.access !== 'public-documentation') fail('source needs HTTPS, revision, license note and actual access basis');
      if (r.sourceReuse !== 'notes-only') fail('external code and assets are not authorized by research');
      if (r.verificationStatus !== 'researched') fail('research notes cannot claim inspected code or runtime validation');
    }
  }
  return errors;
}
