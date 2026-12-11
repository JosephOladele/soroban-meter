import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, tempDirWith } from './helpers.js';

const neverCalled = async () => {
  throw new Error('fetch must not be called when arguments are invalid');
};

for (const bad of ['abc', '-1', '1.5']) {
  test(`run rejects --leeway=${bad} with exit code 2 before any request`, async () => {
    const dir = tempDirWith({ 's.json': { scenarios: [{ name: 'a', transaction: 'AAAA' }] } });
    const { code, err } = await run(['run', 's.json', `--leeway=${bad}`], { cwd: dir, fetchImpl: neverCalled });
    assert.equal(code, 2);
    assert.match(err, /--leeway/);
  });
}
