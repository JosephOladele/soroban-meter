import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run, tempDirWith } from './helpers.js';

test('show rejects a file that is not a valid report and names the file', async () => {
  const dir = tempDirWith({ 'bad.json': { version: 2, scenarios: [] } });
  const { code, err } = await run(['show', 'bad.json'], { cwd: dir });
  assert.equal(code, 2);
  assert.match(err, /bad\.json/);
  assert.match(err, /unsupported report version/);
});
