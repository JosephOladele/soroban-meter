# Module: rpc

Package `@soroban-meter/rpc` in `packages/rpc`. The only package that uses the network.

## Public API

| Export | Purpose |
| --- | --- |
| `simulateTransaction({ rpcUrl, transaction, instructionLeeway, timeoutMs, retries, retryDelayMs, fetchImpl, random })` | Send one `simulateTransaction` JSON-RPC request and return its `result`. |
| `RpcError` | Error with `status`, `code` and `retryable`. |
| `NETWORKS` | Network presets (`testnet` has a public RPC URL; `mainnet` does not). |
| `resolveRpcUrl({ network, rpcUrl })` | An explicit URL wins, otherwise the preset, otherwise an error. |

## Behaviour

- Defaults: 15 second timeout, 2 retries, 500 ms base delay doubled after each attempt.
- Each delay is multiplied by a random factor between 0.5 and 1.5, so many runs that hit a rate limit together do not all retry at the same moment. `random` (default `Math.random`) is the jitter source; tests inject it to make delays predictable.
- Retried: network errors, timeouts, HTTP 429, HTTP 5xx.
- Not retried: other HTTP errors, JSON-RPC errors, invalid JSON, missing `result`.
- `instructionLeeway` is sent as `resourceConfig.instructionLeeway` only when you set it.
- `fetchImpl` lets tests inject a fake `fetch`.
- `timeoutMs` must be a positive integer, and `retries` and `retryDelayMs` non-negative integers. Anything else (`NaN`, negative numbers, fractions, strings) throws `TypeError` before any request is sent.
- Network names are matched only against the exported presets; inherited object property names are unknown networks.

## Tests

`node --test packages/rpc/test` starts a local HTTP server; no internet needed.
