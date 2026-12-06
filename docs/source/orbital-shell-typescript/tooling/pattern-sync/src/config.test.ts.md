## What this file is for
Lines: 1-13

This is a small Vitest test file for the output root guard in the pattern-sync config. It imports dirname from node:path, the test functions from vitest, and REPO_ROOT and resolveRepoRoot from the local config module. The config module computes the root where generated files are written and refuses a root that is not its own checkout.

```mermaid
flowchart LR
A[REPO_ROOT] --> B[resolveRepoRoot]
C[dirname] --> B
```

## The two cases
Lines: 5-13

The describe block named pattern-sync output root holds two tests. The first checks that resolveRepoRoot given REPO_ROOT returns REPO_ROOT, with toBe, which compares by identity for strings. The second passes the parent directory of the repo root, computed with dirname, and wraps the call in an arrow function so that expect can catch the throw. toThrow with a string checks that the error message contains the text pattern-sync refused output root.

The pair covers the accept path and the refuse path. The refusal matters because the tool writes generated files, and a stale environment variable pointing at another worktree could make it write into the wrong checkout.

## How the tool uses it
Lines: 13-13

The tests exercise only the exported function and constant from config.ts, in the same folder, so they document that module's contract.

```mermaid
flowchart LR
A[accept own checkout] --> C[config contract]
B[refuse other checkout] --> C
```
