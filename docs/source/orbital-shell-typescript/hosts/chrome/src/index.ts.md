## The package entry
Lines: 1-1
This file is the public entry of the Chrome host package. It does nothing itself. The first line is a star re-export: export star from a module copies every public export of that module into this one, so consumers import one name space.

The first line re-exports the kernel extension ports file, which builds the secret ports of an extension.

```mermaid
flowchart LR
A[index] --> B[extension ports]
A --> C[host index]
```

## The host re-export
Lines: 2-2
The second line re-exports the host index, defined elsewhere in the host folder. The paths end in .js even though the sources are TypeScript, which is how ECMAScript modules are resolved under the build. Anything not exported through those two files stays private to the package; the tsup config lists this file as the index entry.

## How the crate uses it
Lines: 2-2
Embedders of the Chrome host import from the package root and receive both the secret port factory and the host pieces. The content script has its own entry, named in the tsup config.
