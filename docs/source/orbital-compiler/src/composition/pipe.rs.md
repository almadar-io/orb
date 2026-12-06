## What this file is for
Lines: 1-26
This is the smallest file of the composition module. It handles the behavior/pipe operator, which is sugar for sequencing steps. Normally the .lolo lowering step rewrites a pipe call into direct calls before the JSON .orb is emitted, so the compose pass never sees one.

For the rare case where a pipe literal survives into the .orb, pipe_behaviors is a fallback. It takes a slice of SExpression, a borrowed view of the arguments, and returns the first one cloned, or SExpression Null when the slice is empty. The remaining arguments are ignored. A TODO in the file says full pipe is resolved at lowering time.

The body shows Option handling: first returns an Option of a reference, cloned makes an owned copy, and unwrap_or supplies the default. The TS version used a reduce over closures, but at the .orb level steps are only s-expressions, so returning the seed is the one well-defined result.

```mermaid
flowchart LR
A[pipe call] -->|usually| B[lowering rewrite]
A -->|rarely| C[pipe_behaviors]
C --> D[seed unchanged]
```

The composition module re-exports pipe_behaviors, and the compose pass substitutes its result at the call site. The compose pass itself is in other files.
