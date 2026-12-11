# Configuration

## Scenarios file

```json
{
  "network": "testnet",
  "rpcUrl": "https://soroban-testnet.stellar.org",
  "instructionLeeway": 0,
  "scenarios": [
    { "name": "token.transfer", "transaction": "<base64 transaction envelope>" }
  ]
}
```

| Field | Required | Default | Notes |
| --- | --- | --- | --- |
| `network` | no | `testnet` | `testnet` or `mainnet`. |
| `rpcUrl` | for mainnet | preset | Any `http(s)` Soroban RPC URL. `--rpc-url` overrides it. |
| `instructionLeeway` | no | not sent | Non-negative integer, sent as `resourceConfig.instructionLeeway`. `--leeway` overrides it. |
| `scenarios` | yes | none | Non-empty array. |
| `scenarios[].name` | yes | none | Unique. Used to match scenarios between two reports. |
| `scenarios[].transaction` | yes | none | Base64 `TransactionEnvelope` with exactly one `invokeHostFunction` operation. |

### Getting a transaction

```bash
stellar contract invoke --id <CONTRACT_ID> --source <IDENTITY> --network testnet --build-only -- <function> <args>
```

`--build-only` writes the base64 transaction to stdout instead of sending it. Check `stellar contract invoke --help` for the flags in your stellar-cli version.

## Commands

| Command | Options |
| --- | --- |
| `meter run <scenarios.json>` | `--out report.json` (default `meter-report.json`), `--network`, `--rpc-url`, `--leeway N`, `--json` |
| `meter show <report.json>` | `--markdown` |
| `meter diff <base.json> <head.json>` | `--max-increase 5%` (default), `--metrics cpuInsns,minResourceFee` (default), `--markdown` |

Valid metrics: `cpuInsns`, `memBytes`, `readBytes`, `writeBytes`, `readOnlyEntries`, `readWriteEntries`, `minResourceFee`.

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Success, no regressions |
| 1 | A scenario failed or a metric increased by more than the threshold |
| 2 | Usage or input error (bad flag, missing file, invalid scenarios file) |
| 3 | Unexpected error |

## Report format

`meter run` writes JSON with `version: 1`, `network`, `rpcUrl`, `generatedAt` and a `scenarios` array. Each scenario has `name`, `ok`, `error`, `cpuInsns`, `memBytes`, `readBytes`, `writeBytes`, `readOnlyEntries`, `readWriteEntries`, `minResourceFee` and `latestLedger`. Values that were not available are `null`.

## Keeping a baseline

`meter diff` compares two reports, so CI needs a baseline report to compare against.

1. On `main`, run `meter run meter.scenarios.json --out meter.baseline.json` and commit `meter.baseline.json`.
2. In a pull request, run `meter run meter.scenarios.json --out meter-report.json`, then `meter diff meter.baseline.json meter-report.json --max-increase 5%`.
3. If a change is meant to cost more, regenerate the baseline in the same pull request so the reviewer can see both the code change and the new numbers.

Known limitation: a report stores `rpcUrl` exactly as you passed it. Do not commit a baseline that was made with an RPC URL containing an API key.
