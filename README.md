# soroban-meter

**Measure what each Soroban contract call costs (CPU, memory, ledger I/O, fees) and fail CI when a change makes it more expensive.** It complements the official [stellar-cli](https://developers.stellar.org/docs/tools/cli/stellar-cli) and Stellar RPC: they build and simulate, soroban-meter records the numbers and compares them over time. It does not replace either.

[![CI](https://github.com/soroban-meter-labs/soroban-meter/actions/workflows/ci.yml/badge.svg)](https://github.com/soroban-meter-labs/soroban-meter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Soroban contracts run under hard resource limits, and fees follow resource use. A small refactor can push a function over a limit or double its fee, and teams usually find out late. soroban-meter turns the RPC's `simulateTransaction` result into a small JSON report, and `meter diff` compares two reports and exits non-zero on a regression.

> **Status: v0.1.** The core, RPC client, report renderers, CLI and GitHub Action work and are tested. See [what the numbers mean](docs/troubleshooting.md#what-the-numbers-mean) before you trust a threshold. The GitHub Action is covered by structure tests and a fresh-install CI job; it has not yet been run end to end from a second repository.

## Quickstart (2 minutes, no Stellar account needed)

Needs **Node 22+**. There are no runtime dependencies.

```bash
git clone https://github.com/soroban-meter-labs/soroban-meter
cd soroban-meter
npm install
npm test
npm run demo      # shows a sample report and a sample regression, from committed fixtures
```

Or open the repo in a Codespace / dev container: it runs `npm install && npm test` for you ([`.devcontainer/devcontainer.json`](.devcontainer/devcontainer.json)).

### Measure a real contract

1. Build the transaction for one call with stellar-cli (check `stellar contract invoke --help` for your version):

   ```bash
   stellar contract invoke --id <CONTRACT_ID> --source <IDENTITY> --network testnet --build-only -- transfer --from <A> --to <B> --amount 10
   ```

   It prints a base64 transaction envelope.
2. Put it in a scenarios file (see [`examples/scenarios.example.json`](examples/scenarios.example.json)):

   ```json
   { "network": "testnet", "scenarios": [{ "name": "token.transfer", "transaction": "AAAAAgAAAA..." }] }
   ```
3. Measure, then compare after your change:

   ```bash
   npx meter run meter.scenarios.json --out base.json      # on main
   npx meter run meter.scenarios.json --out head.json      # on your branch
   npx meter diff base.json head.json --max-increase 5%    # exit 1 on regression
   ```

## Architecture

```
  scenarios.json ──▶ cli ──▶ rpc ──────────▶ Soroban RPC (simulateTransaction)
                      │       │
                      │       ▼ result
                      │     core: parseSimulation ──▶ report.json
                      │
                      ├──▶ core: diffReports(base, head) ──▶ regressions? exit code
                      └──▶ report: table / Markdown ──▶ terminal, PR summary
                      
  action: runs the cli in GitHub Actions and writes the diff to the job summary
```

## Modules

Each module is a workspace package with its own tests, docs page and `module:<name>` label.

| Module | Package | What it does | Docs |
| --- | --- | --- | --- |
| core | [`packages/core`](packages/core) | Decode simulation results, build and validate reports, diff them | [module-core](docs/module-core.md) |
| rpc | [`packages/rpc`](packages/rpc) | `simulateTransaction` client with timeouts and retries, network presets | [module-rpc](docs/module-rpc.md) |
| report | [`packages/report`](packages/report) | Plain-text tables and Markdown output | [module-report](docs/module-report.md) |
| cli | [`packages/cli`](packages/cli) | The `meter` command: `run`, `show`, `diff` | [module-cli](docs/module-cli.md) |
| action | [`packages/action`](packages/action) | Composite GitHub Action | [module-action](docs/module-action.md) |

## Configuration

Scenarios file fields (full reference: [docs/configuration.md](docs/configuration.md)):

| Field | Default | Notes |
| --- | --- | --- |
| `network` | `testnet` | `testnet` has a built-in public RPC URL. `mainnet` needs `rpcUrl`. |
| `rpcUrl` | network preset | Overridden by `--rpc-url`. |
| `instructionLeeway` | not sent | Sent to the RPC as `resourceConfig.instructionLeeway`. |
| `scenarios[].name` | required | Unique name used to match scenarios between reports. |
| `scenarios[].transaction` | required | Base64 transaction envelope with one `invokeHostFunction` operation. |

CLI exit codes: `0` success, `1` failed scenario or regression, `2` usage or input error, `3` unexpected error.

## Docs

[Install](docs/install.md) · [Configuration](docs/configuration.md) · [Troubleshooting](docs/troubleshooting.md) · [Architecture](docs/architecture.md) · [CONTRIBUTING](CONTRIBUTING.md) · [ISSUES](ISSUES.md) · [CHANGELOG](CHANGELOG.md)

## Contributing

There are 40 scoped issues, labelled by module and effort, with good first issues for newcomers. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and [ISSUES.md](ISSUES.md). Comment on an issue to claim it and wait to be assigned.

## License

[MIT](LICENSE)
