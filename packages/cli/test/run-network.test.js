import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { okFetch, run, tempDirWith } from './helpers.js';

test('--network overrides the network in the scenarios file', async () => {
  const dir = tempDirWith({
    's.json': { network: 'mainnet', scenarios: [{ name: 'a', transaction: 'AAAA' }] },
  });
  const urls = [];
  const fetchImpl = async (url, init) => {
    urls.push(String(url));
    return okFetch(url, init);
  };
  const { code } = await run(['run', 's.json', '--network', 'testnet'], { cwd: dir, fetchImpl });
  assert.equal(code, 0);
  assert.ok(urls[0].startsWith('https://soroban-testnet.stellar.org'), urls[0]);
  const report = JSON.parse(readFileSync(join(dir, 'meter-report.json'), 'utf8'));
  assert.equal(report.network, 'testnet');
});
