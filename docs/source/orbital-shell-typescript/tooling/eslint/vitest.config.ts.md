## What this file is for
Lines: 1-8

This is the test runner configuration for the eslint tooling package. It imports defineConfig from vitest/config and exports a default call to it. defineConfig does nothing at run time except give the options object its type, so an editor can check the field names.

The only section is test. include is an array of two glob patterns: files ending in dot test dot ts under a __tests__ folder, and files with the same ending under a test folder. Globs with a double star match any depth of subfolder. globals true makes the test functions such as describe, it and expect available without imports.

```mermaid
flowchart LR
A[__tests__ globs] --> C[vitest]
B[test globs] --> C
C --> D[run rule tests]
```

## How the package uses it
Lines: 8-8

Vitest reads this file when the package's test script runs, which is defined in package.json elsewhere. The tests it finds are the unit tests for the lint rules in the sibling rules folder. The pair of folder patterns lets tests live in either layout.

```mermaid
flowchart LR
A[config file] --> B[vitest run]
```
