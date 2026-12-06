## What this file is for
Lines: 1-12
This file is a test only module that guards patches made to vendored iOS code. The iOS sources compile only for iOS, so the tests read their text with include_str and check that specific lines are present or absent. A normal build on a Mac can then notice if a patch was lost.

body_of takes a source string and a function signature and returns the slice from the signature to the end of that function. The lifetime parameter a ties the returned slice to the source, so the borrow checker knows the result cannot outlive the text. It finds the start with find and expect, then picks an end marker depending on indentation: a method inside an impl ends with four spaces and a closing brace, a free function ends with a closing brace at column zero.

Three constants hold the vendored winit window, the winit app state and the blitz shell window. The include_str macro reads each file at compile time. In lib.rs this module is declared under cfg(test) only.

```mermaid
flowchart LR
A[include_str sources] --> B[body_of]
B --> C[assert contains]
```

## The redraw and keyboard checks
Lines: 14-43
The first test checks that the iOS request_redraw method calls queue_gl_or_metal_redraw and no longer calls setNeedsDisplay. The second checks that queue_gl_or_metal_redraw puts the window in a next pass set and starts the waker, that old bug strings are gone, and that the cleared and wakeup transitions drain the next pass set with mem::take, which swaps out a value and leaves a default behind. Together they say a redraw asked during a redraw pass waits for the next pass.

The third test checks that the Blitz window only allows input method editing on non mobile targets and that the iOS focus sync raises the keyboard only when a text input or canvas input is focused, so the keyboard does not pop up when the window opens.

```mermaid
flowchart LR
A[request_redraw] --> B[queue redraw]
B --> C[next pass set]
C --> D[wakeup transition]
```
