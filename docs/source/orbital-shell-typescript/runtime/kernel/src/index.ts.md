## What this file is for
Lines: 1-43
This is the entry point, or barrel file, of the kernel package of the TypeScript shell. It contains no logic: every line is an export star statement that re-exports all public names from another module. The file extension js in each path is the TypeScript convention for ES modules, where imports name the compiled file.

The effect is that code outside the package imports from one place and gets the whole public surface. A name exported by any listed file becomes part of the package's API; names not exported by those files stay private.

## The client and credential groups
Lines: 1-19
The first group re-exports the client host files: the event transport, awaiting, channel transport, circuit store, client kernel, declared input dispatch, inbound dispatch, local fold, render sigils, the state book, the trait mount error and the trait types. The credentials group follows: env vars, scope and vault. The effects group adds in-flight calls and the on-device model, and the events group adds the EventBus and emit-stamp.

```mermaid
flowchart LR
A[index] --> B[client]
A --> C[credentials]
A --> D[effects]
A --> E[events]
```

## The kernel, loader and runtime groups
Lines: 20-41
The kernel group re-exports decode, engine, frame applier, host, secret ports, lane, os port, os fetch port, program effects and wire. The loader group has lazy page, asked loader, fetch loader and schema loader. Then come the declared collections, the local store, residence and routed persistence transports, identity routing, the runtime types, and the two service files.

```mermaid
flowchart LR
A[index] --> B[kernel]
A --> C[loader]
A --> D[runtime]
A --> E[service]
```

## The last export
Lines: 42-43
The final line re-exports the native memory persistence file, added after a blank line with double quotes, a small style difference from the others. An export star re-exports everything but a default export, and two files exporting the same name would clash, so each name must be unique across the list.
