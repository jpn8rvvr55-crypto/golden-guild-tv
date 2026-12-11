import { isTerritoryCode } from './geo';
import type { ContentType, RightsGrant } from './types';
import { CLEARANCE_STATUSES, PLATFORM_IDS, WINDOW_KINDS } from './types';

export function validateGrant(grant: RightsGrant, contentType?: ContentType): string[] {
  const errors: string[] = [];
  if (!grant.rightsHolder.trim()) errors.push('Rights holder');
  if (!grant.licensor.trim()) errors.push('Licensor');
  if (!grant.licensee.trim()) errors.push('Licensee');
  if (!grant.contractRef.trim()) errors.push('Contract');
  if (grant.licenseType !== 'exclusive' && grant.licenseType !== 'non-exclusive') {
    errors.push('License type');
  }
  if (contentType && !['live', 'replay', 'highlight', 'clip'].includes(contentType)) {
    errors.push('Content type');
  }
  for (const code of [...grant.territories.include, ...grant.territories.exclude]) {
    if (!isTerritoryCode(code)) errors.push('Territory code');
  }
  for (const platform of grant.platforms) {
    if (!PLATFORM_IDS.includes(platform)) errors.push('Platform');
  }
  for (const window of grant.windows) {
    if (!WINDOW_KINDS.includes(window.kind)) errors.push('Window kind');
    const start = Date.parse(window.start);
    const end = Date.parse(window.end);
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) errors.push('Window order');
    for (const rule of window.blackouts) {
      const ruleStart = Date.parse(rule.start);
      const ruleEnd = Date.parse(rule.end);
      if (Number.isNaN(ruleStart) || Number.isNaN(ruleEnd) || ruleEnd <= ruleStart) {
        errors.push('Blackout order');
      }
      if (rule.territories.length === 0 || rule.territories.some((code) => !isTerritoryCode(code))) {
        errors.push('Blackout territory');
      }
    }
  }
  if (!CLEARANCE_STATUSES.includes(grant.musicClearance)) errors.push('Music clearance');
  if (!CLEARANCE_STATUSES.includes(grant.talentClearance)) errors.push('Talent clearance');
  return [...new Set(errors)];
}
