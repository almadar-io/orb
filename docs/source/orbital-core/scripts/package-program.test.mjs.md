## What this file is for
Lines: 1-3
This file is the unit test suite for package-program.mjs, using the test runner built into Node. It imports test from node:test and the strict assert module, and then imports the exported helpers PLATFORMS, args, builtBinary, repoOnly and shipsFrom from the script. That import is the reason the script runs its command code only when it is the entry point. Strict assert means equality checks use strict comparison and deepEqual compares by structure.

## Platform and argument tests
Lines: 5-29
The first test checks that builtBinary puts every platform binary at its target triple inside one cargo target folder, including the exe suffix for Windows. A second test is marked as a control: for the gnu libc, the Linux x64 binary reads from the gnu target while Darwin arm64 stays on its own triple. A third test pins the five platform names to their npm os and cpu values, in order, through Object.entries and map.

The args test checks that arguments become an object with the command under an underscore key, and that a flag with no value throws a message matching a regular expression.

```mermaid
flowchart LR
A[builtBinary] --> B[Target triple]
C[PLATFORMS] --> B
D[args] --> E[Option object]
```

## Shipping and exclusion tests
Lines: 31-50
The shipsFrom tests build a fake tree with one tracked file and one generated folder. A tracked file ships, a file under the generated folder ships, an untracked build output does not, and a sibling folder that shares the generated folder's name as a prefix does not ship, which is the control for the path separator rule. A second control checks that with no tree, a clean checkout ships everything.

The repoOnly tests check that the lockfile and the githooks folder never ship, and that the files an app is generated from, such as package.json, Dockerfile, .gitignore and .env.example, still ship. Tests named control in this style prove that a rule rejects only what it should. The tests do not cover the platform, meta or stage commands, which touch the file system and git and are defined in the script.

```mermaid
flowchart LR
A[shipsFrom] --> B[Tracked file]
A --> C[Generated dir]
A --> D[Ignored output]
B --> E[Ships]
C --> E
```
