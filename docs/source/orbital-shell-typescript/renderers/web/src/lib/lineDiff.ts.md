## What this file is for
Lines: 1-16
This file computes a line-level diff between two texts, and its comment calls it the one diff every diff view renders. It exports the interface LineDiffLine, whose type field is a union of the string literals added, removed and unchanged, with optional line numbers for the before and after sides and the line content. The helper linesOf splits on newlines and gives an empty list for empty text. The doc comment names Myers' O(ND) algorithm with the linear-space middle-snake split, the one git uses.

## computeLineDiff
Lines: 16-36
computeLineDiff splits both texts, creates an ops array and calls diffRange to fill it. It then walks the ops with two counters, bn and an. An unchanged op takes both numbers, a removed op takes only the before number, and an added op only the after number. The postfix increment in bn++ yields the old value and then increases it. Content is read from a for removed and unchanged ops and from b for added ones. DiffOp is a small private interface holding a type and an index.

```mermaid
flowchart LR
A[computeLineDiff] --> B[diffRange]
B --> C[middleSnake]
B -->|recurse| B
A --> D[LineDiffLine list]
```

## diffRange
Lines: 38-59
diffRange works on half-open ranges of both arrays and appends ops in order. It first consumes a common prefix as unchanged ops, then measures a common suffix and remembers where the tail starts. If one side is now empty, the other side's lines are all added or all removed. Otherwise it calls middleSnake and recurses on the part before the snake, emits the snake as unchanged, recurses on the part after it, and finally emits the suffix. The recursion is the divide and conquer that keeps memory linear.

## middleSnake
Lines: 61-108
middleSnake finds the diagonal run in the middle of a shortest edit path, returned as a four-number tuple x, y, u, v in absolute indices. The tuple return type has a fixed length. It allocates two Int32Array buffers, one for forward and one for backward furthest-reaching points, indexed by diagonal k with an offset. Loops over d, the edit count, extend the forward and then the backward search, following diagonals while lines match. Whenever the two searches overlap, which depends on whether delta is odd, it returns the snake. If the loops end the function throws an Error, since the comment says that is unreachable for differing texts.

```mermaid
sequenceDiagram
participant Diff as diffRange
participant Snake as middleSnake
Diff->>Snake: ranges of a and b
Snake->>Snake: forward and backward search
Snake-->>Diff: x y u v
```

## How the crate uses it
Lines: 107-108
The throw at the end is the only error path. Diff views elsewhere in the renderer call computeLineDiff and render the returned lines; those components are defined elsewhere.
