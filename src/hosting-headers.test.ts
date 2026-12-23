import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// public/_headers (Cloudflare, Netlify) and vercel.json (Vercel) must send the same headers.
function fromHeadersFile(): Record<string, string[]> {
  const rules: Record<string, string[]> = {};
  let path = '';
  for (const line of readFileSync(new URL('../public/_headers', import.meta.url), 'utf8').split('\n')) {
    if (!line.trim()) continue;
    if (!line.startsWith(' ')) path = line.trim();
    else (rules[path] ??= []).push(line.trim());
  }
  return rules;
}

function fromVercel(): Record<string, string[]> {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
    headers: { source: string; headers: { key: string; value: string }[] }[];
  };
  const rules: Record<string, string[]> = {};
  for (const rule of config.headers) {
    const path = rule.source.replace('/(.*)', '/*');
    rules[path] = rule.headers.map((h) => `${h.key}: ${h.value}`);
  }
  return rules;
}

test('vercel.json sends the same headers as public/_headers', () => {
  assert.deepEqual(fromVercel(), fromHeadersFile());
});
