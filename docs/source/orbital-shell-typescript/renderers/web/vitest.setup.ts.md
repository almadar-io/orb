## What this file is for
Lines: 1-5

This is the vitest setup file for the web renderer, listed as a setup file in the test configuration. It runs before each test file. The header comment explains why it registers the jest-dom matchers by hand. The subpath import that does this in one step pulls expect from vitest through jest-dom's own resolution, which lands on the workspace root's older vitest instance. The matchers then extend the wrong expect, and every call to toBeInTheDocument throws an Invalid Chai property error.

## Registering the matchers
Lines: 6-10

The file imports all exports of the jest-dom matchers module as a namespace object named matchers, imports expect from vitest, which here resolves to this package's own runner, and imports configure from the React testing library. It then calls expect.extend with the matchers object. Extend adds each matcher function to this runner's expect, so the matchers and the runner are the same instance. A namespace import with the star form collects every named export into one object.

## Async timeout
Lines: 12-13

A comment says a test kernel is WebAssembly compiled in the test process, so under a parallel run its first paint takes longer than the one second default of the testing library. The file calls configure with asyncUtilTimeout set to 5000 milliseconds, which raises the time that waitFor and findBy queries wait.

```mermaid
sequenceDiagram
participant Setup
participant vitest
participant Testing library
Setup->>vitest: expect.extend matchers
Setup->>Testing library: configure timeout 5000
```

The render and core projects in the vitest configuration list this file in their setup files. The matcher types are declared in the testing declaration file in the types folder.
