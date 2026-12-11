# Troubleshooting

## What the numbers mean

`simulateTransaction` returns the resources the RPC recommends reserving for a transaction. soroban-meter reads CPU instructions and read/write bytes from the base64 `transactionData` in that response, and `minResourceFee` from the response. These are **recommended reservations from a simulation**, not a precise trace of what the call burns, and the RPC may add a safety margin. Compare like with like: same network, same RPC provider, same `instructionLeeway`, and similar ledger state. A change of a few percent between two runs can be noise, which is why `meter diff` has a threshold.

`memBytes` comes from the response's `cost` field. The RPC docs only show `cost` in example output, not in the response schema, so it may be missing; it then shows as `-` and is never counted as a regression.

How the tail of `transactionData` is read: see [module-core](module-core.md#how-resources-are-decoded).

## Errors

| Message | Cause and fix |
| --- | --- |
| `cannot read <file>` / `is not valid JSON` | Wrong path or a corrupt file. Paths are relative to where you run `meter`. |
| `"scenarios" must be a non-empty array` | The scenarios file has no scenarios. |
| `network "mainnet" has no public RPC preset` | Pass `--rpc-url` or set `rpcUrl`. |
| `RPC returned HTTP 429` | Rate limited. The client retries; use a provider with a higher limit. |
| `network error: ...` | RPC unreachable or timed out (15 s default). Check the URL and your connection. |
| `failed: HostError ...` in the table | The simulation itself failed: wrong arguments, missing auth, or contract error. Fix the transaction and rebuild it. |
| `simulation result contained no resource data` | The RPC replied without `transactionData` or `cost`. Check the provider and the RPC version. |

## Tests fail on my machine

Run `node --version`; you need 22 or newer. Tests start a local HTTP server on a random port and need no internet.

## Cannot find package '@soroban-meter/core'

Running `node packages/cli/bin/meter.js` fails with `ERR_MODULE_NOT_FOUND` for a `@soroban-meter/*` package. The workspace packages are not linked. Run `npm install` in the repository root (it downloads nothing else, because there are no runtime dependencies) and try again.

## Usage errors and exit code 2

Exit code 2 always means the command line or an input file was wrong, not that a contract regressed. The message after `meter:` names the problem: a missing file, an unknown option, a missing argument, or an invalid scenarios or report file. Run `meter --help` for the full syntax.
