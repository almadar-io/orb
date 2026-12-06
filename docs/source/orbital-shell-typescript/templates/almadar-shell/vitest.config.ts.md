## What this file is for
Lines: 1-8

This is the Vitest configuration at the root of the almadar-shell template. It imports defineConfig from vitest/config and exports a default object with a test section.

include lists two glob patterns: any test file ending in .test.ts under a folder named __tests__, and any such file under a folder named test. Only files matching these are run, so scripts and sources are not picked up by accident. globals true makes describe, it and expect available without imports, which matches how the template's tests are written.

```mermaid
flowchart LR
A[__tests__ files] --> C[vitest]
B[test files] --> C
```

## How the template uses it
Lines: 8-8

The test script of the project runs vitest with this file. The client package has its own test settings in its vite config, so this one applies to the template root.
