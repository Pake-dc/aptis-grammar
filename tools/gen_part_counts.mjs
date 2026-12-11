#!/usr/bin/env node
// Generate topic counts with the same getTopics() logic used by the app.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'public/data/part_counts.json');
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input) => {
  const url = String(input);
  if (!url.startsWith('./data/') || !url.endsWith('.json')) {
    throw new Error(`Unexpected fetch while generating counts: ${url}`);
  }
  const body = await readFile(resolve(root, 'public', url.slice(2)), 'utf8');
  return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
};

const server = await createServer({
  root,
  appType: 'custom',
  logLevel: 'silent',
  server: { middlewareMode: true },
});

let counts;
try {
  const { PART_META, getTopics } = await server.ssrLoadModule('/src/data.ts');
  counts = {};
  for (const part of Object.keys(PART_META)) {
    counts[part] = (await getTopics(part)).length;
  }
} finally {
  await server.close();
  globalThis.fetch = originalFetch;
}

const json = `${JSON.stringify(counts, null, 2)}\n`;
if (process.argv.includes('--check')) {
  const current = await readFile(output, 'utf8').catch(() => '');
  if (current !== json) {
    throw new Error('part_counts.json is stale; run npm run gen:counts');
  }
  console.log('part_counts.json is current');
} else {
  await writeFile(output, json, 'utf8');
  console.log(`Updated part_counts.json (${Object.keys(counts).length} parts)`);
}
