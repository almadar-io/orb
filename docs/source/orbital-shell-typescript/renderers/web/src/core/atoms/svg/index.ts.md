## What this file is for
Lines: 1-12
This is the barrel file of the svg folder. It does no work of its own. It collects the twelve drawing atoms of the folder, SvgBranch, SvgConnection, SvgFlow, SvgGrid, SvgLobe, SvgMesh, SvgMorph, SvgNode, SvgPulse, SvgRing, SvgShield and SvgStack, so that other code can import them from one place.

Each line is a re-export with a named list. For every atom it re-exports the component and its props type, written with the inline type keyword in front of the props name. That modifier marks the item as a type only, so it is erased when the code is compiled and does not appear at runtime. This matters with settings that require type exports to be marked.

```mermaid
flowchart LR
A[SvgBranch] --> E[index]
B[SvgConnection] --> E
C[SvgFlow] --> E
D[9 more atoms] --> E
```

The paths start with a dot and a slash, so each atom is read from a file in the same folder. The parent atoms folder, defined elsewhere, can in turn re-export this barrel. A barrel hides the file layout from callers: moving an atom to another file only requires a change here.
