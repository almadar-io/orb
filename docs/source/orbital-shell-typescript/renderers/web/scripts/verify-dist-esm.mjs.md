## What this file is for
Lines: 1-14
This script imports every built ESM entry of the package under plain Node. The header explains why: bundlers paper over CommonJS interop problems, such as a named import from a package that uses module.exports, so only a consumer that loads the package natively, such as server rendering or the runtime tests, shows the bug. This script performs the same load.

It imports readFileSync, resolve, pathToFileURL and startsWithUseClient from the ensure-use-client library. The root is the folder above the script, found with import.meta.dirname, and the package.json file is read and parsed.

## Collecting entries
Lines: 15-21
The script builds a Set of entry paths. It loops over the values of the package exports map and keeps an object target whose import field is a string starting with the dist prefix. The checks use typeof, which narrows the unknown JSON shape, and a Set removes duplicates when several export keys share a file.

## Loading each entry
Lines: 22-33
The entries are sorted for stable output. For each one the script awaits a dynamic import of its file URL, which runs the module under Node's ESM loader, so a broken CommonJS named import throws. A top-level await is allowed because this is a module. After loading, it also checks that the file starts with the use client directive, except for the design-classes folder, throwing an Error otherwise. A try and catch records failures, prints ok or FAIL with the message, and continues with the other entries.

```mermaid
flowchart LR
A[package.json exports] --> B[dist entries]
B --> C[import under Node]
C --> D[use client check]
D --> E[ok or FAIL]
```

## The result
Lines: 34-39
If any entry failed, the script prints a count, using a small expression to choose the singular or plural word, and exits with status 1. Otherwise it prints how many entries loaded.

## How the crate uses it
Lines: 39-39
It is a package script run after the build. It reads the package manifest and the built dist files, which are produced elsewhere, and it shares the use client test with the helper that adds the directive.
