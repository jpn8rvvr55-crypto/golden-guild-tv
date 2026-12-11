const TERRITORY = /^[A-Z]{2}(?:-[A-Z0-9]{1,3})?$/;

export function normalizeTerritory(input: string | null | undefined, fallback = 'US'): string {
  if (!input) return fallback;
  const code = input.trim().toUpperCase();
  return TERRITORY.test(code) ? code : fallback;
}

/** Demo geo. Production replaces this with a real lookup. Default viewer is US. */
export function geoStub(override?: string | null): string {
  return normalizeTerritory(override, 'US');
}

export function clockStub(overrideIso?: string | null, clock: () => Date = () => new Date()): string {
  if (overrideIso) {
    const ms = Date.parse(overrideIso);
    if (!Number.isNaN(ms)) return new Date(ms).toISOString();
  }
  return clock().toISOString();
}

export function parseTerritoryList(text: string): { codes: string[]; invalid: string[] } {
  const parts = text
    .split(/[\s,]+/)
    .map((part) => part.trim().toUpperCase())
    .filter(Boolean);
  const codes: string[] = [];
  const invalid: string[] = [];
  for (const part of parts) {
    if (TERRITORY.test(part)) codes.push(part);
    else invalid.push(part);
  }
  return { codes, invalid };
}

export function formatTerritoryList(codes: readonly string[]): string {
  return codes.map((code) => code.toUpperCase()).join(', ');
}

export function isTerritoryCode(value: string): boolean {
  return TERRITORY.test(value.trim().toUpperCase());
}
