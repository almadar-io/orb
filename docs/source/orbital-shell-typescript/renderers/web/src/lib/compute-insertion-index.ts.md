## What this file is for
Lines: 1-23
This module holds pure geometry for drag and drop in the web renderer: given where each child sits and where the pointer is, it says at which index a dropped item belongs. It touches no DOM, so it can be tested with plain numbers.

DOMRectLike is an interface of six numbers: top, left, right, bottom, width and height. The comment explains why it exists: a real DOMRect fits, and so does a box built by a union helper for wrappers with display contents, whose own bounding rectangle is always empty. This is structural typing, where any object with the right fields is accepted. InsertionAxis is a string literal union of vertical and horizontal.

## The insertion index
Lines: 24-40
computeInsertionIndex takes a readonly array of rects, a pointer object and an axis, and returns a number. For the vertical axis it uses findIndex to find the first child whose vertical midpoint is below the pointer, and returns the array length when none is, meaning append at the end.

For the horizontal axis a container may wrap onto several lines. The function iterates the lines from wrappedLines, skips lines that end above the pointer, and on the first line that holds the pointer finds the first child whose horizontal midpoint is right of the pointer. The nullish coalescing operator then falls back to one past the last index of that line. If the pointer is below every line, the result is the array length.

```mermaid
flowchart LR
A[childRects and pointer] --> B[computeInsertionIndex]
B -->|vertical| C[first midpoint below]
B -->|horizontal| D[wrappedLines]
D --> E[index in line]
```

## Grouping children into lines
Lines: 41-61
WrappedLine is a private interface with the child indices and the line's bottom. wrappedLines walks the rects in document order with forEach. A rect whose vertical range overlaps the current line joins it and widens the line's top and bottom with Math.min and Math.max; otherwise it starts a new line. The working array uses an intersection type, WrappedLine plus a top field, so the extra field stays internal while the function's declared return type hides it.

Drag and drop code in the renderer, defined elsewhere, calls computeInsertionIndex with measured rects. The preview node file named in the header supplies the union helper.
