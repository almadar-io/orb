## What this file is for
Lines: 1-24

This is the build configuration for the web renderer package, written for tsup, a bundler built on esbuild. It imports defineConfig from tsup and ensureUseClient from a script in the package's scripts folder. A comment says the dev build skips declaration files, the slow step, and the full build always emits them. The flag emitDts is true unless the environment variable SHELL_WEB_SKIP_DTS equals one.

REACT_EXTERNAL lists packages that must not be bundled in: react, react-dom, react-router-dom, the react JSX runtime and the tanstack react-query package. Marking them external keeps one copy of React in the final app.

ESM_ENTRIES is an object that maps each output name to a source file. The names include index, test-support, core, components, hooks, providers, context, renderer, runtime, lib, avl, storage browser, and two auth entries. The runtime output is built from the preview index, not the runtime folder's own index, which is visible in the mapping.

## The main ESM build
Lines: 26-40

defineConfig takes an array, so three builds run. The first builds all entries together in one ESM build. The comment explains why: with shared chunks, a module reached from several entries ships once, so each React context, provider store and kernel singleton exists once per app. The options turn on declaration output according to emitDts, set clean to false, turn off sourcemaps, enable splitting and tree shaking, and set the external list. The banner adds a use client directive at the top of every file. The onSuccess hook is an async function that calls ensureUseClient on the dist folder for the entry names, to make sure each output keeps the directive.

## The SSR and design class builds
Lines: 41-67

The second build is the SSR-safe subset for Docusaurus and webpack sites. It has one entry, ssr index, with both esm and cjs formats, splitting off, and a different external list that adds lucide-react. noExternal lists clsx and tailwind-merge, which forces them into the bundle so the output is self-contained. Its onSuccess hook runs ensureUseClient for the js and the cjs files.

The third build emits the design-class vocabulary, from the design-classes source file, in both formats without splitting. The comment says these are plain functions loaded by the Tailwind preset's CommonJS require, which is the link back to the Tailwind configuration.

```mermaid
flowchart LR
A[tsup config] --> B[ESM build one chunk set]
A --> C[SSR build esm and cjs]
A --> D[design-classes build]
```

The package's build and dev build scripts run this file, and the package exports map points at the outputs. The ensureUseClient script is defined in the scripts folder.
