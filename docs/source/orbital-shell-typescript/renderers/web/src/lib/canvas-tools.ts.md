## What this file is for
Lines: 1-4
This file lists the canvas editing tools a studio host can turn on for its canvas. The header says a persona's shell manifest declares the list, and the canvas never branches on persona. So the canvas asks only whether a tool is on, and which tools a persona gets is data. The file has no imports.

## The tool list
Lines: 5-26
CANVAS_TOOLS is an exported constant array ending in as const. That makes it a readonly tuple of string literals, and the compiler keeps the exact names. It has ten entries, each with a short doc comment: multiSelect for shift-click and box selection, clipboard, inlineText for double-click text editing, zoomToSelection, designHandles, autoLayout, sizeLimits, absolute for position and constraints, guides for smart guides and measure for distances.

## The tool type
Lines: 28-28
CanvasTool is defined as the type of an element of the tuple: typeof CANVAS_TOOLS gives the tuple type, and indexing it with number gives the union of all its element types. The result is a union of the ten strings, derived from the array, so a tool name is added in one place and the type follows.

```mermaid
flowchart LR
A[CANVAS_TOOLS] --> B[CanvasTool]
B --> C[hasCanvasTool]
```

## The check
Lines: 30-32
hasCanvasTool takes a readonly array of tools and one tool and returns whether the array includes it, using Array.includes. Readonly in the parameter means the function promises not to change the list. Canvas components elsewhere call it with the list from the host's manifest to decide whether to show a feature, such as the inline text editing handled by useInlineTextEdit.
