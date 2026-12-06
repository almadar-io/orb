# orbital-shell-typescript

orbital-shell-typescript is how Orbital programs run on the web. It holds two things side by side: a Rust code generator that writes a web project from a program, and the TypeScript packages that project runs on. Those packages include the React renderer that draws every page, the hosts for the browser, Node and Chrome extensions, and the `@almadar/core` type package. Most of what a user sees in a browser comes from this repository.

## Where it sits

```mermaid
flowchart TD
  core[orbital-core]
  wasm[orbital-wasm]
  ts[orbital-shell-typescript]
  cli[orb]
  apps[web apps and sites]
  core --> ts
  wasm --> ts
  ts -. shell program .-> cli
  ts --> apps
```

Arrows point from a crate to the crates that use it. The Rust half depends on orbital-core (the base and eval layers) for the IR and the shell interface. The TypeScript half loads the kernel compiled by [orbital-wasm](../orbital-wasm/index.md), or the same kernel as a native Node add-on. `orb` is not linked to this crate: it runs `orb-shell-typescript` as a separate program over the shell protocol (the dotted arrow). Web apps and sites consume the npm packages.

## What it does, in plain terms

Generating a web app takes two steps. First the Rust generator reads the resolved program and writes a small project from a template: shared TypeScript types, Zod schemas, an Express server and a React client. Then, at runtime, that project does very little on its own. The kernel runs the program. The server is a fixed host that answers the kernel's questions (database rows, HTTP calls, secrets), and the client is a fixed host that draws what the kernel says to draw.

The renderer is the large part. `@almadar/shell-web` holds a React component for every UI pattern the language knows: buttons, forms, tables, charts, maps, canvases, games and learning tools. A program names patterns; the renderer paints them.

## Key concepts

- **Shell.** A target platform: a template plus a generator. This one targets the web, plus a Chrome extension variant.
- **Shell protocol.** How `orb` talks to `orb-shell-typescript`: "what are you" and "generate this".
- **Kernel-hosted app.** The generated app runs the program on the kernel; the server and client only answer I/O.
- **KernelEngine.** The TypeScript wrapper around the WebAssembly kernel. It answers host asks and applies frames.
- **Pattern.** A named UI building block, such as atoms and molecules. The renderer maps each pattern name to a React component.
- **Host ports.** The per-platform answers to kernel asks: key-value storage, OS fetch, credentials, files.
- **Pattern sync.** A tool that scans the React components and writes the pattern registry types, so the language and the renderer agree.

## How the code is organised

The repository is a mix of one Rust crate and about a dozen npm packages.

```mermaid
flowchart LR
  gen[src/<br/>Rust generator]
  tmpl[templates/]
  rt[runtime/kernel<br/>shell-runtime]
  hosts[hosts/<br/>browser · node · chrome]
  web[renderers/web<br/>shell-web]
  corets[core/<br/>@almadar/core]
  gen --> tmpl
  corets --> rt
  rt --> hosts
  rt --> web
```

### The Rust generator

| Path | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root. |
| [`src/shell.rs`](src/shell.rs.md), [`src/shell_program.rs`](src/shell_program.rs.md) | The web shell and its shell-protocol program. |
| [`src/backend/`](src/backend/mod.rs.md) | Generation: [shared types and schemas](src/backend/shared.rs.md), [IR types to TypeScript](src/backend/types.rs.md), the [kernel-hosted server](src/backend/kernel_host.rs.md). |
| `src/codegen/` | Shared pieces: handler headers, TypeScript identifiers, the service credential manifest. |
| [`src/chrome/`](src/chrome/src/lib.rs.md) | The Chrome extension shell: [program checks](src/chrome/src/program.rs.md) and its [backend](src/chrome/src/backend.rs.md). |
| `src/bin/` | The `orb-shell-typescript` binary. |

### The TypeScript packages

| Path | Package | What it holds |
|---|---|---|
| [`core/`](core/index.ts.md) | `@almadar/core` | The central type package: program types, builders, diffs, route matching, row queries, language data. |
| [`runtime/kernel/`](runtime/kernel/src/index.ts.md) | `@almadar/shell-runtime` | The shared runtime: the [KernelEngine](runtime/kernel/src/kernel/engine.ts.md), the [client kernel contract](runtime/kernel/src/client/client-kernel.ts.md), loaders, credentials, events. |
| `runtime/logger/` | `@almadar/logger` | The logger every package uses. |
| [`hosts/browser/`](hosts/browser/src/index.ts.md) | `@almadar/shell-browser` | Browser ports: key-value storage, page facts, auth. |
| [`hosts/node/`](hosts/node/src/index.ts.md) | `@almadar/shell-node` | Node ports: the server runtime, credentials, OS access, the kernel loader. |
| [`hosts/chrome/`](hosts/chrome/src/index.ts.md) | `@almadar/shell-chrome` | Chrome extension ports. |
| [`renderers/web/`](renderers/web/src/index.ts.md) | `@almadar/shell-web` | The React renderer: `components/` (~300 files: atoms, molecules, organisms, templates, game, learning), `core/`, `hooks/`, `providers/`, the browser [kernel engine](renderers/web/src/kernel/engine.ts.md) and [tick driver](renderers/web/src/kernel/tick-driver.ts.md). |
| [`bridges/node/`](bridges/node/src/lib.rs.md) | (native add-on) | The kernel as a Node add-on with the same API as the wasm package. |
| [`tooling/eslint/`](tooling/eslint/index.js.md) | `@almadar/eslint-plugin` | Lint rules that keep components pure render. |
| [`tooling/syntax/`](tooling/syntax/lsp/src/server.ts.md) | `@almadar/syntax` | Editor support and the language server for `.orb` and `.lolo`. |
| [`tooling/pattern-sync/`](tooling/pattern-sync/src/index.ts.md) | `@almadar/pattern-sync` | Scans components and writes the pattern registry types. |
| `templates/` | | `almadar-shell` (the Express and React app template) and `chrome-shell` (the extension template). |

## Folder guides

The larger folders have their own index with the same layout as this page:

- [`core/src/`](core/src/index.md)
- [`core/src/types/`](core/src/types/index.md)
- [`hosts/chrome/`](hosts/chrome/index.md)
- [`hosts/node/`](hosts/node/index.md)
- [`renderers/web/scripts/`](renderers/web/scripts/index.md)
- [`renderers/web/src/`](renderers/web/src/index.md)
- [`renderers/web/src/components/`](renderers/web/src/components/index.md)
- [`renderers/web/src/components/avl/`](renderers/web/src/components/avl/index.md)
- [`renderers/web/src/components/avl/atoms/`](renderers/web/src/components/avl/atoms/index.md)
- [`renderers/web/src/components/avl/molecules/`](renderers/web/src/components/avl/molecules/index.md)
- [`renderers/web/src/components/core/`](renderers/web/src/components/core/index.md)
- [`renderers/web/src/components/core/molecules/`](renderers/web/src/components/core/molecules/index.md)
- [`renderers/web/src/components/core/organisms/`](renderers/web/src/components/core/organisms/index.md)
- [`renderers/web/src/components/game/`](renderers/web/src/components/game/index.md)
- [`renderers/web/src/components/game/atoms/`](renderers/web/src/components/game/atoms/index.md)
- [`renderers/web/src/components/game/molecules/`](renderers/web/src/components/game/molecules/index.md)
- [`renderers/web/src/core/`](renderers/web/src/core/index.md)
- [`renderers/web/src/core/atoms/`](renderers/web/src/core/atoms/index.md)
- [`renderers/web/src/core/lib/`](renderers/web/src/core/lib/index.md)
- [`renderers/web/src/hooks/`](renderers/web/src/hooks/index.md)
- [`renderers/web/src/lib/`](renderers/web/src/lib/index.md)
- [`renderers/web/src/providers/`](renderers/web/src/providers/index.md)
- [`runtime/kernel/src/`](runtime/kernel/src/index.md)
- [`templates/almadar-shell/packages/client/`](templates/almadar-shell/packages/client/index.md)
- [`tooling/eslint/rules/`](tooling/eslint/rules/index.md)
- [`tooling/pattern-sync/src/`](tooling/pattern-sync/src/index.md)
- [`tooling/syntax/`](tooling/syntax/index.md)
## Reading order

1. [`src/lib.rs`](src/lib.rs.md) and [`src/backend/mod.rs`](src/backend/mod.rs.md), to see what the generator writes.
2. [`src/backend/kernel_host.rs`](src/backend/kernel_host.rs.md), to understand why the generated server is so small.
3. [`runtime/kernel/src/kernel/engine.ts`](runtime/kernel/src/kernel/engine.ts.md), to see how TypeScript drives the kernel.
4. [`renderers/web/src/kernel/tick-driver.ts`](renderers/web/src/kernel/tick-driver.ts.md), to see frames reach the page.
5. [`renderers/web/src/renderer/index.ts`](renderers/web/src/renderer/index.ts.md), then one component under `renderers/web/src/components/`, to see a pattern painted.
6. [`templates/almadar-shell/packages/client/src/kernel-host.ts`](templates/almadar-shell/packages/client/src/kernel-host.ts.md), to see a generated client wire it together.

## For contributors

**The renderer is pure render.** `@almadar/shell-web` uses core primitives only, with no raw HTML. Components draw what the kernel says; they never evaluate expressions, filter or order rows, or pick values. Entity-bound organisms are wired through the event bus, and the ESLint plugin enforces much of this.

**Hosts answer, they do not decide.** Host ports return raw I/O. If a port needs to make a choice about the program, the logic belongs in orbital-core.

**A package change is invisible until built.** Rebuild with `pnpm --filter <pkg> build`; a type-contract change needs the full build, not `build:dev`. Check nobody else is reading the package's `dist/` before rebuilding it.

**New patterns.** Add the component, then run pattern sync so the registry types and the language agree. Only atom and molecule patterns are core; organisms are composed in `.lolo`.

**The Rust half follows the Rust rules.** `cargo test -p orbital-shell-typescript` with a name filter. The generator never depends on the compiler.
