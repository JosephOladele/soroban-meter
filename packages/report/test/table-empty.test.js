import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderTable } from '../src/index.js';

test('renderTable with zero rows prints only the header and separator', () => {
  const lines = renderTable(['name', 'count'], []).split('\n');
  assert.equal(lines.length, 2);
  assert.equal(lines[0], 'name  count');
  assert.equal(lines[1], '----  -----');
});
