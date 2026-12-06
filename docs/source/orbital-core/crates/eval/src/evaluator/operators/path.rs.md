## What this file is for
Lines: 1-70
This file implements two grid pathfinding operators, path/astar and path/reachable, for game logic. The header says grid cells are objects with integer x and y, and that the open set is a linear scanned array and not a heap, with a deterministic tie break of lower f, then lower h, then earliest insertion, so Rust and JavaScript produce identical paths. It sits in the operators module of the eval crate.

Cell is a small struct with two i64 fields and the derives Clone, Copy, PartialEq, Eq and Hash. Copy means a cell is passed by value like a number, and Hash lets it live in hash based collections. cell_value builds an object value with x and y. read_cell reads a point through read_fields from the vector sibling and requires whole numbers with the whole helper, naming the parameter in errors. The two wrapper functions eval_cell and eval_extent convert the error type with the question mark operator.

key turns a cell into the text x comma y, which serves as a hash key. read_blocked reads an array of cells into a HashSet of keys with collect into a Result, so one bad cell stops the collection. neighbor_offsets returns four orthogonal offsets in the fixed order north, east, south, west, plus four diagonals when the flag is set. arg_bool reads an optional boolean defaulting to false.

```mermaid
flowchart LR
A[read cell] --> B[read blocked]
B --> C[path astar]
B --> D[path reachable]
E[neighbor offsets] --> C
E --> D
```

## The A star operator
Lines: 71-182
PathAstarOp reads start, goal, blocked cells, width, height and the diagonal flag. A closure named heuristic captures the goal and the flag: it returns the Chebyshev distance for eight way movement and the Manhattan distance for four way movement. A struct Node is declared inside the method, a local item that exists only there, holding the cell, g, h, f and an insertion order.

The search keeps open as a vector, came_from and g_score as hash maps keyed by text, and closed as a set. Each loop picks the best node by scanning the vector with the tie break rule, removes it with swap_remove, which is fast because it moves the last element into the hole, and returns the path if the goal is reached. The path is rebuilt by following came_from with while let and reversed. Each neighbour is bounds checked against width and height, skipped if blocked or closed, and added if it gives a better score. The deterministic scan is what makes every host produce the same path, at the cost of a linear scan per step. If the open set empties, the result is an empty array.

```mermaid
stateDiagram-v2
[*] --> Pick
Pick --> Goal : cell is goal
Pick --> Expand : lowest f then h then order
Expand --> Pick : push neighbours
Goal --> [*] : rebuild path
```

## The reachable operator
Lines: 183-233
PathReachableOp does a breadth first search up to a number of steps. The frontier is a vector of tuples of a cell and a distance, and an index walks it as a queue, which avoids removing from the front. It skips cells beyond the step limit, blocked cells and visited ones, and records each new cell. At the end it sorts row by row with sort_by, comparing y and then x using Ordering::then, so the output order is fixed.

## Tests and how the crate uses the file
Lines: 234-281
The test checks that an open grid with one step from the middle reaches five cells, that a straight path has three cells, that fewer than five arguments is an ArityMismatch error, and that null or malformed arguments give errors that name the problem, such as the argument start, an array, a missing field and a boolean.

The operator kind enum in the sibling kind module lists both structs, and the registry in the parent module, defined elsewhere, maps the names path/astar and path/reachable to them. The helpers read_fields and whole come from the vector sibling.
