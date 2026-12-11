import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { okFetch, run, tempDirWith } from './helpers.js';

test('run --json prints the report as JSON and still writes the file', async () => {
  const dir = tempDirWith({ 's.json': { scenarios: [{ name: 'a', transaction: 'AAAA' }] } });
  const { code, out } = await run(['run', 's.json', '--json', '--rpc-url', 'http://rpc.test'], {
    cwd: dir,
    fetchImpl: okFetch,
  });
  assert.equal(code, 0);
  const printed = JSON.parse(out);
  assert.equal(printed.version, 1);
  assert.equal(printed.scenarios[0].cpuInsns, 2000);
  const written = JSON.parse(readFileSync(join(dir, 'meter-report.json'), 'utf8'));
  assert.equal(written.scenarios[0].name, 'a');
});
