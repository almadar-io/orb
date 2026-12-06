## The test configuration
Lines: 1-8
This file configures vitest for the Chrome host package. defineConfig from vitest/config types the object. The test section includes every file ending in .test.ts under the test folder, so tests live outside src and are never bundled.

passWithNoTests makes the run succeed when no test files exist, so a fresh package does not break a workspace-wide test command.

```mermaid
flowchart LR
A[vitest config] --> B[test folder]
B --> C[test files]
```

## How the crate uses it
Lines: 8-8
The test script of the package runs vitest, which loads this default export. Nothing imports it.
