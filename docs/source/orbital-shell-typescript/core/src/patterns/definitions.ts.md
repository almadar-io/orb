## What this file is for
Lines: 1-17

This small module exposes the full pattern registry. It imports the registry JSON file with an import attribute, with type json, which tells the bundler and the runtime to load the file as JSON data. It also imports the PatternEntry and PatternsRegistry types from the patterns index. The comment says the registry holds descriptions, enum lists and recommender hints, and that it is built as its own entry so a client bundle that never calls into it never carries it. Running clients read the slim runtime contract instead, and designers, validators and prompt builders import from here.

patternsRegistry is exported with the type PatternsRegistry, assigned from the JSON by a type assertion. The next two lines, registry and PATTERN_REGISTRY, export the same value under two more names, so older callers keep working.

getPatternDefinition takes a pattern type name and returns its PatternEntry or null. It uses the optional chaining operator to index the patterns record, which may be absent, and the nullish coalescing operator to turn a missing entry into null.

```mermaid
flowchart LR
A[patterns-registry JSON] --> B[patternsRegistry]
B --> C[registry]
B --> D[PATTERN_REGISTRY]
B --> E[getPatternDefinition]
```

## How the crate uses it
Lines: 17-17

The prompt helpers and the factory schema code import the registry through the patterns index, which is defined elsewhere. Keeping the full registry in its own entry lets bundlers leave it out of client builds that only need the slim contract.
