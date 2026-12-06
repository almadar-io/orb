## What this file is for
Lines: 1-16
This file names the program effects, the effects the language's trio of behavior, program and related operators route to the host, and the types of their outcomes. It has no logic beyond one type guard. It imports many types from the core package and the core kernel-wire module, and re-exports PlayedStep with export type.

## The effect list
Lines: 16-37
PROGRAM_EFFECTS is a constant array of string literals ending in as const. As const makes the array readonly and gives each element its literal type. ProgramEffectName is derived from it with typeof and an indexed access, so the type and the list cannot drift apart. isProgramEffect is a type guard with the return type name is ProgramEffectName; it casts the array to readonly string array to call includes, and a true result narrows the string.

```mermaid
flowchart LR
A[PROGRAM_EFFECTS] --> B[ProgramEffectName]
B --> C[isProgramEffect]
```

## Request and result types
Lines: 39-68
ProgramValidationReport has readonly valid, errors and warnings. StepRequest describes one transition a host is asked to play: orbital, trait, from state, event and payload, with optional entity fields merged into the row, config knobs, a now timestamp, a settle cutoff and a test-only identity. ProgramEffectOutcome is a discriminated union on the ok field. The ok true member holds a result of one of many types, and the ok false member holds an error string and optional validator issues.

```mermaid
flowchart LR
A[PROGRAM_EFFECTS] --> B[ProgramEffectName]
B --> C[isProgramEffect]
D[StepRequest] --> E[ProgramEffectOutcome]
```

## How the crate uses it
Lines: 68-68
The host file imports isProgramEffect, ProgramEffectName and ProgramEffectOutcome to route a substrate ask to the program handler and to turn its outcome into a typed answer. The handler itself is supplied by the host and is defined elsewhere.
