## The test configuration
Lines: 1-3
This three-line file is the Vitest configuration for the browser host package. It imports defineConfig from vitest/config and exports a config with one setting: test.include has a single glob, test/**/*.test.ts, so the runner picks up every file ending in .test.ts under the test folder.

Unlike the core package's config, it does not turn on globals, so tests in this package import describe, it and expect explicitly from vitest. defineConfig is an identity function that gives the object a type, so a misspelled key is a compile error.

```mermaid
flowchart LR
A[vitest config] --> B[include glob]
B --> C[test files]
```

Nothing imports this file. The test runner reads it when it starts in this package. The tests it finds exercise modules such as the kv port, the page facts reader and the storage layer, which are explained in their own lessons.

```mermaid
flowchart LR
A[Runner] --> B[config]
B --> C[kv tests]
B --> D[storage tests]
```
