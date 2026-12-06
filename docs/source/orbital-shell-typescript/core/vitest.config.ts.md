## The test configuration
Lines: 1-8
This file is the Vitest configuration for the core package, eight lines long. It imports defineConfig from vitest/config and exports the result as the default export. defineConfig only gives the object a type so editors can check its keys.

The test object has two settings. include lists glob patterns, __tests__/**/*.test.ts and test/**/*.test.ts, so Vitest runs any file ending in .test.ts under either of those two folders. globals is true, which makes describe, it, expect and the other test functions available without importing them in each test file.

```mermaid
flowchart LR
A[vitest.config.ts] --> B[include globs]
A --> C[globals true]
B --> D[Test files]
```

Nothing else in the package imports this file. The test runner reads it when it starts in the core package, and it controls which test files run for the types and other modules reviewed in this batch.

```mermaid
flowchart LR
A[Test runner] --> B[defineConfig]
B --> C[Run matching tests]
```
