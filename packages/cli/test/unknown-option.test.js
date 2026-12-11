import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './helpers.js';

const commands = [
  ['run', 'scenarios.json'],
  ['show', 'report.json'],
  ['diff', 'a.json', 'b.json'],
];

for (const command of commands) {
  test(`meter ${command[0]} exits 2 on an unknown option`, async () => {
    const { code, err } = await run([...command, '--bogus']);
    assert.equal(code, 2);
    assert.match(err, /^meter: /);
  });
}
