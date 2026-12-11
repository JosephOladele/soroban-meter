import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const yml = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../action.yml'), 'utf8');

test('the action links workspaces before it runs meter', () => {
  const install = yml.indexOf('name: Link workspaces');
  const measure = yml.indexOf('name: Measure');
  assert.notEqual(install, -1, 'install step is missing');
  assert.ok(install < measure, 'install step must come before the measure step');
});

test('the install step runs from the root of the action checkout', () => {
  assert.match(yml, /working-directory: \$\{\{ github\.action_path \}\}\/\.\.\/\.\./);
  assert.match(yml, /run: npm install --no-audit --no-fund/);
});
