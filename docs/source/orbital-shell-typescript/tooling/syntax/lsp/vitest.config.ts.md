## What this config is for
Lines: 1-11
This file configures vitest for the language server package. It imports defineConfig from vitest/config and exports the config as the default. The test block includes every file under src whose name ends in .test.ts, turns on globals so the test functions need not be imported, and sets the test timeout to thirty thousand milliseconds.

The comment gives the reason for the timeout: some integration tests run the orb package through npx with a thirty second limit of their own, and the default of five seconds is too tight when the machine is busy. The numeric literal with an underscore is a separator that makes a long number easier to read.

```mermaid
flowchart LR
A[vitest config] --> B[src test files]
A --> C[30 s timeout]
```

The test files, such as the server tests and the completion tests in this package, are picked up by the include pattern. Nothing else imports this file.
