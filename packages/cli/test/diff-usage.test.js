import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './helpers.js';

test('diff needs exactly two report files', async () => {
  const one = await run(['diff', 'fixtures/sample-report.json']);
  assert.equal(one.code, 2);
  assert.match(one.err, /usage: meter diff/);

  const three = await run(['diff', 'fixtures/sample-report.json', 'fixtures/sample-report.json', 'fixtures/sample-report.json']);
  assert.equal(three.code, 2);
  assert.match(three.err, /usage: meter diff/);
});
