## What this file is for
Lines: 1-19
This is the build configuration of the kernel package, written for tsup, a TypeScript bundler. It is a configuration file, not part of the runtime. It imports readdirSync from node:fs, join and relative from node:path, and defineConfig from tsup.

## Collecting entry points
Lines: 5-10
The entries function takes a directory and returns a list of file paths. It reads the directory with readdirSync and the withFileTypes option, which returns entry objects instead of names, and flat-maps over them. For each entry it joins the path, recurses into a directory, includes a file that ends in .ts, and otherwise returns an empty array. Returning an array from flatMap lets a branch contribute zero or one items, so the result is a flat list of every TypeScript file under the folder.

## The configuration
Lines: 12-19
defineConfig is a helper that gives the object type checking. The entry option is built with Object.fromEntries from pairs: each key is the file's path relative to src with the .ts ending removed, and each value is the path. Naming every source file as an entry makes the package emit one output file per source file, so deep imports keep working.

The format is esm only. dts true also generates declaration files, which is why a type contract change needs the full build, as the project notes say. splitting true lets shared code go into common chunks, treeshake true removes unused exports, and clean true empties the output folder before each build.

```mermaid
flowchart LR
A[src files] --> B[entries]
B --> C[defineConfig]
C --> D[esm output]
C --> E[declaration files]
```

## How the package uses it
Lines: 19-19
The package build script runs tsup, which reads this file by name. The files it bundles are the ones listed in the package index and their siblings.
