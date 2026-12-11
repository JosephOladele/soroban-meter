import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../src/main.js';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

export function sink() {
  let text = '';
  return { write: (s) => { text += s; }, get text() { return text; } };
}

export async function run(argv, extra = {}) {
  const stdout = sink();
  const stderr = sink();
  const code = await main(argv, { stdout, stderr, cwd: root, retryDelayMs: 1, ...extra });
  return { code, out: stdout.text, err: stderr.text };
}

export function transactionData(instructions, readBytes, writeBytes) {
  const buf = Buffer.alloc(32);
  buf.writeUInt32BE(instructions, 12);
  buf.writeUInt32BE(readBytes, 16);
  buf.writeUInt32BE(writeBytes, 20);
  return buf.toString('base64');
}

export const okFetch = async () => {
  const body = {
    result: { transactionData: transactionData(2000, 40, 8), minResourceFee: '1234', latestLedger: 7 },
  };
  return {
    status: 200,
    ok: true,
    text: async () => JSON.stringify(body),
    json: async () => body,
  };
};

export function tempDirWith(files) {
  const dir = mkdtempSync(join(tmpdir(), 'meter-'));
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, name), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return dir;
}
