import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.expo',
  'coverage',
  'android',
  'ios',
  'web-build',
  'cache',
]);

const TEXT = new Set(['.md', '.ts', '.tsx', '.js', '.mjs', '.json']);

const BANNED: Array<{ name: string; re: RegExp }> = [
  { name: 'bonus', re: /\bbonus\b/i },
  { name: 'return', re: /\breturn\b/i },
  { name: 'investment', re: /\binvestment\b/i },
  { name: 'equity', re: /\bequity\b/i },
  { name: 'shares', re: /\bshares\b/i },
  { name: 'stock', re: /\bstock\b/i },
  { name: 'royalty', re: /\broyalty\b/i },
  { name: 'profit share', re: /profit share/i },
  { name: 'passive income', re: /passive income/i },
  { name: 'your cut', re: /your cut/i },
];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (TEXT.has(path.extname(name)) && name !== 'package-lock.json' && name !== 'inlineCache.ts' && !name.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
}

function visibleSource(file: string, source: string): string {
  const ext = path.extname(file);
  if (ext === '.md') {
    return source
      .replace(/<!-- vocab-list:start -->[\s\S]*?<!-- vocab-list:end -->/g, '')
      .replace(/```[\s\S]*?```/g, '');
  }
  if (ext === '.json') return source;
  return source.replace(/\breturn\b(?=\s*(?:$|[;(){}<>\w"'`\[]))/gm, ' ');
}

describe('product vocabulary', () => {
  it('keeps finance words out of docs, comments, and product strings', () => {
    const failures: string[] = [];
    for (const file of walk(root)) {
      if (file.endsWith(`${path.sep}tests${path.sep}vocabulary.test.ts`)) continue;
      const source = visibleSource(file, readFileSync(file, 'utf8'));
      const lines = source.split('\n');
      lines.forEach((line, index) => {
        if (/revenue share/i.test(line) && !/venue concession/i.test(line)) {
          failures.push(`${path.relative(root, file)}:${index + 1} revenue share`);
        }
        for (const banned of BANNED) {
          if (banned.re.test(line)) {
            failures.push(`${path.relative(root, file)}:${index + 1} ${banned.name}`);
          }
        }
      });
    }
    expect(failures).toEqual([]);
  });
});
