# hosts/chrome

This folder is the package `@almadar/shell-chrome`: the ports a Chrome extension answers the kernel's asks with. It covers the browser's tabs, its credential rows, the on-device prompt model and the text embedder. Each port does one raw operation. The kernel decides what is allowed and shapes every result.

## Where it sits

```mermaid
flowchart LR
  core[core package]
  web[shell-web]
  host[src/host]
  kernel[src/kernel]
  entry[src/index.ts]
  core --> host
  web --> host
  web --> kernel
  kernel --> entry
```

Arrows point from a package or folder to the code that imports it. The host files import types from `@almadar/core` and credential helpers from `@almadar/shell-web` ([`credentials.ts`](src/host/credentials.ts.md)). [`extension-ports.ts`](src/kernel/extension-ports.ts.md) builds the secret ports from shell-web as well. The package index re-exports the kernel folder ([`src/index.ts`](src/index.ts.md)). The package sits beside the [Node host](../node/index.md) under `hosts/`, and the [crate index](../../index.md) shows where hosts fit.

## What it does, in plain terms

A Chrome extension has two halves: a worker and content scripts that run inside pages. The tab port is split the same way. The worker side ([`port.ts`](src/host/tabs/port.ts.md)) talks to tabs and to content scripts. The page side ([`executor.ts`](src/host/tabs/executor.ts.md)) runs commands over one document and issues element ids. Neither side decides anything: the kernel validates each request and shapes each result, and the code performs one raw tab operation per ask.

The other ports follow the same rule. The [prompt port](src/host/prompt.ts.md) puts Chrome's Prompt API behind the on-device model port. The [embedder](src/host/embedder.ts.md) gets its feature-extraction library injected, so the entry stays dependency-free. The [consent port](src/host/consent.ts.md) calls `launchWebAuthFlow` and returns the redirect. The [credentials port](src/host/credentials.ts.md) keeps encrypted rows in `chrome.storage`.

## Key concepts

- **Port.** A host-side answer to a kernel ask. The host does raw I/O only.
- **Tab port.** The seam between the kernel's browser and tab effects and the browser, with a worker side and a content-script side ([`port.ts`](src/host/tabs/port.ts.md)).
- **Content script.** Code the extension injects into pages. [`content.ts`](src/host/content.ts.md) is its small entry, kept separate so the page bundle stays small.
- **Page executor.** The generic executor over one document with `query`, `watch`, `apply` and `act` ([`executor.ts`](src/host/tabs/executor.ts.md)).
- **Credential rows.** The kernel's encrypted credential records, stored by the host and never decrypted by it ([`credentials.ts`](src/host/credentials.ts.md)).
- **ChromePortError.** The error type the raw ports throw, with a closed code such as `CANCELLED` or `MODEL_UNAVAILABLE` ([`errors.ts`](src/host/errors.ts.md)).

## How the code is organised

| Path | What it holds |
|---|---|
| [`src/index.ts`](src/index.ts.md) | Package entry. Re-exports the kernel extension ports. |
| [`src/host/index.ts`](src/host/index.ts.md) | Entry of the host ports: tabs, credentials, prompt model, embedder. |
| [`src/host/tabs/`](src/host/tabs/port.ts.md) | The tab port: [`port.ts`](src/host/tabs/port.ts.md), [`executor.ts`](src/host/tabs/executor.ts.md), [`content.ts`](src/host/tabs/content.ts.md), [`messages.ts`](src/host/tabs/messages.ts.md), [`template.ts`](src/host/tabs/template.ts.md). |
| [`src/host/credentials.ts`](src/host/credentials.ts.md), [`consent.ts`](src/host/consent.ts.md) | Credential rows in extension storage and the auth consent answer. |
| [`src/host/prompt.ts`](src/host/prompt.ts.md), [`embedder.ts`](src/host/embedder.ts.md) | On-device model and embedder ports. |
| [`src/kernel/extension-ports.ts`](src/kernel/extension-ports.ts.md) | Builds the secret ports for an extension host. |
| [`tsup.config.ts`](tsup.config.ts.md), [`vitest.config.ts`](vitest.config.ts.md) | Build and test setup. |

## Reading order

1. [`src/index.ts`](src/index.ts.md), to see what the package exports.
2. [`src/kernel/extension-ports.ts`](src/kernel/extension-ports.ts.md), to see how secrets are kept without answering values to the program.
3. [`src/host/tabs/messages.ts`](src/host/tabs/messages.ts.md), for the message surface both halves share.
4. [`src/host/tabs/port.ts`](src/host/tabs/port.ts.md), then [`executor.ts`](src/host/tabs/executor.ts.md), for the two halves of the tab port.
5. [`src/host/consent.ts`](src/host/consent.ts.md) and [`src/host/prompt.ts`](src/host/prompt.ts.md), for two smaller ports.

## For contributors

**Hosts answer, they do not decide.** The files state this repeatedly: the kernel validates, shapes results and chooses styles, fields and interactions. A port performs one raw operation. A choice about the program belongs in orbital-core.

**Pass the Chrome API in.** Each side receives only the slice of the Chrome API it needs, as in `ChromeStorageArea` and `ChromeIdentityApi`. The extension passes the real `chrome` object and tests pass fakes. Keep that pattern for a new port.

**Two bundles.** [`tsup.config.ts`](tsup.config.ts.md) builds `index` and `content` as separate ESM entries, so the content script does not pull in credentials, the prompt model or the embedder. Do not import the larger host index from content-script code.

**Tests.** Tests live in the package's `test` folder, not in `src`, and run with vitest. There are test files for the tab port, the tab executor, credentials, consent, the embedder, the prompt port and the extension secret ports.
