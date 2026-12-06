# hosts/node

This folder is the package `@almadar/shell-node`: the Node program host of the kernel. It runs a program on the kernel engine and answers the kernel's asks for rows, services, secrets, credentials and live streams. It also holds the Node storage and network ports, such as key-value files and the token endpoint POST.

## Where it sits

```mermaid
flowchart LR
  core[core package]
  rt[shell-runtime]
  loader[kernel-loader.ts]
  prog[kernel-program.ts]
  server[OrbitalServerRuntime]
  ports[host-ports and kv-node]
  core --> loader
  rt --> prog
  loader --> prog
  prog --> server
  rt --> ports
```

Arrows point from a thing to the code that uses it. The loader installs the kernel evaluator from core ([`kernel-loader.ts`](src/kernel-loader.ts.md)). [`kernel-program.ts`](src/kernel-program.ts.md) imports the loader and the `KernelEngine` from shell-runtime. The server runtime and the program host build on it ([`OrbitalServerRuntime.ts`](src/runtime/OrbitalServerRuntime.ts.md), [`kernel-workspace-host.ts`](src/program/kernel-workspace-host.ts.md)). The ports fill gaps that shell-runtime leaves open ([`host-ports.ts`](src/host-ports.ts.md)). The package sits beside the [Chrome host](../chrome/index.md); the [crate index](../../index.md) shows where hosts fit.

## What it does, in plain terms

1. [`kernel-loader.ts`](src/kernel-loader.ts.md) loads and starts the kernel for Node. It installs the evaluator and the language bundle.
2. [`kernel-program.ts`](src/kernel-program.ts.md) runs one program on the engine and reads what it emits. The program's own atoms do the work. The host answers the secret, random and credential asks.
3. [`OrbitalServerRuntime.ts`](src/runtime/OrbitalServerRuntime.ts.md) runs a registered program: it drives ticks and mounts and answers asks. It serves no HTTP routes. A served program composes `std-http-server` for that.
4. The [`program/`](src/program/index.ts.md) folder is the host side of the program and behavior effects. It runs the installed `orb` binary and parses its JSON, and it re-implements none of the resolution, printing or validation.

## Key concepts

- **Host ask.** A question the kernel sends out that only the host can answer, such as a secret or a row. The host replies with raw data.
- **KernelProgram.** One program running on the kernel engine, with its emitted payloads ([`kernel-program.ts`](src/kernel-program.ts.md)).
- **Credential rows.** The kernel's encrypted credential records, kept in a JSON file in the layout the native host also writes, so one file serves both hosts ([`credential-rows.ts`](src/credential-rows.ts.md)).
- **Dev master key.** A development key file, created on first use with owner-only access and refused under `NODE_ENV` production ([`dev-master-key.ts`](src/dev-master-key.ts.md)).
- **Workspace host.** A git repository under the project workspaces folder, run by the `std-workspace` atom through the program's own os grants ([`kernel-workspace-host.ts`](src/program/kernel-workspace-host.ts.md)).
- **Token post.** The POST to a token endpoint: https only, declared origin, public addresses only, no redirects ([`token-post.ts`](src/token-post.ts.md)).
- **Key-value effects.** get, put, delete, scan and batch over a directory or memory map, one JSON file per namespace ([`kv-node.ts`](src/kv-node.ts.md)).

## How the code is organised

| Path | What it holds |
|---|---|
| [`src/index.ts`](src/index.ts.md) | Package entry: star re-exports of the modules below. |
| [`src/kernel-loader.ts`](src/kernel-loader.ts.md), [`kernel-program.ts`](src/kernel-program.ts.md) | Load the kernel and run a program on it. |
| [`src/host-ports.ts`](src/host-ports.ts.md), [`credential-rows.ts`](src/credential-rows.ts.md), [`dev-master-key.ts`](src/dev-master-key.ts.md) | Credential scope, credential row storage and the dev key. |
| [`src/kv-node.ts`](src/kv-node.ts.md), [`token-post.ts`](src/token-post.ts.md), [`os-native.ts`](src/os-native.ts.md) | Key-value storage, the token POST and the native os port. |
| [`src/runtime/`](src/runtime/OrbitalServerRuntime.ts.md) | [`OrbitalServerRuntime.ts`](src/runtime/OrbitalServerRuntime.ts.md), the largest file of the host. |
| [`src/program/`](src/program/index.ts.md) | [`index.ts`](src/program/index.ts.md) (program effects), [`createProgramHandlers.ts`](src/program/createProgramHandlers.ts.md), [`kernel-workspace-host.ts`](src/program/kernel-workspace-host.ts.md), [`workspace-host.ts`](src/program/workspace-host.ts.md). |
| [`tsup.config.ts`](tsup.config.ts.md), [`vitest.config.ts`](vitest.config.ts.md) | Build and test setup. |

## Reading order

1. [`src/index.ts`](src/index.ts.md), to see the eleven modules the package exports.
2. [`src/kernel-loader.ts`](src/kernel-loader.ts.md), to see how the kernel starts on Node.
3. [`src/kernel-program.ts`](src/kernel-program.ts.md), to see one program run and what the host answers.
4. [`src/runtime/OrbitalServerRuntime.ts`](src/runtime/OrbitalServerRuntime.ts.md), to see ticks, mounts and asks together.
5. [`src/program/index.ts`](src/program/index.ts.md), to see how the program effects call the `orb` binary.
6. [`src/kv-node.ts`](src/kv-node.ts.md) and [`src/token-post.ts`](src/token-post.ts.md), for two raw ports in detail.

## For contributors

**Hosts answer, they do not decide.** Header comments say the kernel decides grants, and the host only performs the raw step. [`kv-node.ts`](src/kv-node.ts.md) returns misses as data and reserves errors for a bad request or a storage failure. Keep new ports that way.

**Keep the layout shared with the native host.** The key-value files and the credential rows file follow the layout the Rust host writes. Changing either here without the native host breaks the shared file.

**Process-spawning code stays out of browser bundles.** [`tsup.config.ts`](tsup.config.ts.md) gives `OrbitalServerRuntime`, `kernelWorkspace` and `createProgramHandlers` their own entries. The header of [`createProgramHandlers.ts`](src/program/createProgramHandlers.ts.md) says it is not exported from the main index because it spawns processes, but the package index does list it, so the comment and the export disagree.

**Tests.** Tests are in the package's `test` folder, including key-value, token post, credential rows, the dev master key, the program host and a `runtime-parity` folder. Inject fakes for the network and the file system, as [`token-post.ts`](src/token-post.ts.md) does for its request functions.
