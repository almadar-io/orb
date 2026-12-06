## What this file is for
Lines: 1-5
This file has one function, guardHolds, which decides whether a guard holds. The header states the rule: a guard that throws does not hold, it blocks its transition exactly like a false guard, and the error is handed to onError. It names one rule on every path, the JS runtime, the code the TypeScript shell generates and the Rust kernel. The file has no imports.

```mermaid
flowchart LR
A[check] -->|true| B[holds]
A -->|false| C[blocked]
A -->|throws| D[onError then blocked]
```

## The function
Lines: 6-13
guardHolds takes a check function that returns a boolean and an onError callback that takes an Error, and returns a boolean. It calls check inside try. If the call returns, that value is the answer. If it throws, the catch block normalises the thrown value: when it is an Error instance it is passed on, and otherwise String turns it into text and a new Error wraps it. This matters because JavaScript lets code throw any value, and the narrowing with instanceof gives onError a real Error every time. The function then returns false.

Passing functions as arguments is the closure and callback idiom here. The caller decides what the check reads and what reporting does, and this function fixes only the failure rule.

## How the crate uses it
Lines: 13-13
Interpreted and generated code both call it so a failing guard behaves the same on each path. The caller supplies the check and the error reporting, and those callers are defined elsewhere.
