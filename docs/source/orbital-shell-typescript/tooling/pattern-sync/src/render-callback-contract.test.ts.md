## What this file is for
Lines: 1-8

This Vitest file tests how the parser classifies function props: those that return a value, called render callbacks here, versus plain event callbacks. It imports Node file helpers, the test functions, parseComponent from the parser, defined elsewhere, and PATTERNS_DIR from the config module.

## Parsing a probe component
Lines: 9-29

The first test creates a temporary directory, writes Probe.tsx with an interface of two props: describe, a function taking an object and returning a Promise of an object, and onSelect, a function from a string to void. It calls parseComponent and finds each prop by name with Array.find and optional chaining.

It asserts that describe matches types function with renderCallback true and nonAuthorable true, and has no kind. It asserts that onSelect matches types function with kind callback, and has no nonAuthorable. So the rule is that a return-valued function is runtime only and cannot be written in .lolo, while an event style callback is a plain callback kind. toMatchObject checks that the given fields are present and ignores any others. The try and finally block removes the temp directory.

```mermaid
flowchart LR
A[function returns value] --> B[renderCallback and nonAuthorable]
C[function returns void] --> D[kind callback]
```

## The generated registry
Lines: 31-36

The second test reads the real patterns-registry.json, parses it, and looks at the describe prop of the machine-panel pattern. It asserts the same flags: renderCallback true and nonAuthorable true, and no kind. This checks that the generated shared registry, not just the parser in isolation, carries the flag for MachinePanel.

## How the tool uses it
Lines: 37-37

The test guards both the parser and the generated output of the sync tool in this folder. Where the flags are consumed, such as the validator, is defined elsewhere.

```mermaid
sequenceDiagram
participant T as Test
participant P as parser
participant R as registry
T->>P: parse probe
T->>R: read machine-panel
```
