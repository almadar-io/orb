## What this file is for
Lines: 1-19

This small module holds applyParamsToWholeOrb, the pure overlay for an entire stored orb. Its header calls it the companion to applyParamsToOrb, which works on one orbital. It applies the same overlay to every orbital in the schema by joining each orbital to its matching manifest entry, and it returns a new OrbitalSchema. There is no input or output.

The imports are the OrbitalDefinition and OrbitalSchema types, the OrbitalParamsManifest and OrbitalFactoryParams types, and the function applyParamsToOrb from the sibling file.

## The function
Lines: 20-39

applyParamsToWholeOrb takes the orb, a readonly array of manifests and one params object. A readonly array parameter promises not to modify the caller's list. It first builds a Map from orbital name to manifest, filling it with a for of loop. Then it creates an empty array of rebuilt orbitals and loops over the orb's orbitals. An orbital with no manifest is pushed through unchanged and the loop continues. Otherwise the result of applyParamsToOrb for that orbital is pushed. The returned schema spreads the original orb and replaces its orbitals, so the input is never mutated.

Note that the same params object is passed to every orbital with a manifest. Validation of the keys against each manifest happens in the single-orbital module, which is defined elsewhere.

```mermaid
flowchart LR
A[manifests] --> B[Map by orbital name]
B --> C[applyParamsToWholeOrb]
D[applyParamsToOrb] --> C
C --> E[new OrbitalSchema]
```

## How the crate uses it
Lines: 39-39

The factory runtime index re-exports this function. Callers that hold a stored orb and its manifests, which are produced by extractManifest in a sibling file, use it to apply parameters across all orbitals at once.
