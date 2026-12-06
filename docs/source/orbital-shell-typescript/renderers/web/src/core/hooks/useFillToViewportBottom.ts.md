## What this file is for
Lines: 1-12
useFillToViewportBottom sizes an element from where it starts down to the bottom of the screen. The comment gives the use: a Trello-style board whose lists keep to the screen and scroll their own cards, so the board's sideways scrollbar stays visible. The hook returns a pair: a callback ref and a height in pixels, which is undefined when disabled or not yet measured.

Two constants set the limits: a bottom gap of sixteen pixels and a minimum height of 320 pixels. The file imports useCallback, useEffect and useState from React.

## Measuring
Lines: 13-34
The return type is a tuple, a fixed-length array with a type for each position: a function taking an HTMLElement or null, and a number or undefined. The element is held in state, with the callback ref being setNode, so the effect runs when the element mounts. Height is state too.

measure is a useCallback. It does nothing when disabled, when no node exists, or when window is not defined, which protects against server rendering. Otherwise it reads the node's top edge from getBoundingClientRect, subtracts it and the gap from the window's inner height, rounds the result and takes the larger of that and the minimum.

The effect clears the height when disabled or when there is no node. Otherwise it measures once, adds a resize listener on window and returns a cleanup that removes it. Passing the same measure function to add and remove is what makes removal work.

```mermaid
flowchart LR
A[callback ref] --> B[node state]
B --> C[measure]
D[resize event] --> C
C --> E[height state]
```

Board layouts elsewhere in the crate attach the ref to their strip and apply the height as a style.
