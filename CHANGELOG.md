# Changelog

All notable changes are recorded here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- `core`: `parseSimulation`, `decodeResourceTail`, report creation and validation, `diffReports`.
- `rpc`: `simulateTransaction` client with timeouts and retries, `testnet` preset.
- `report`: plain-text and Markdown renderers.
- `cli`: `meter run`, `meter show`, `meter diff`.
- `action`: composite GitHub Action.
- Documentation, CI, contributor tooling and 40 scoped issues.
- `core`: `readOnlyEntries` and `readWriteEntries`, the number of ledger entries a call reads and writes, decoded from the footprint by `decodeFootprintCounts`. Both are in `METRICS`, so `meter diff --metrics` can gate on them (#14).
- `rpc`: retry delays get 50% to 150% random jitter, so parallel runs hitting a rate limit spread their retries out. `simulateTransaction` takes a `random` option to make the jitter deterministic in tests (#18).

### Fixed
- `rpc`: reject inherited object property names as unknown network presets.
- `core`: `parseSimulation` documents its return value with a `Measurement` JSDoc typedef, so editors autocomplete its fields (#5).
- `cli`: `meter run` fails with exit code 2 before any RPC call when the `--out` directory does not exist (#54).
- `rpc`: `simulateTransaction` throws `TypeError` before sending when `timeoutMs` is not a positive integer or `retries` or `retryDelayMs` is not a non-negative integer. `retries: NaN` used to retry forever (#17).
