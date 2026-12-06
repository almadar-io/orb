## What this file is for
Lines: 1-18
This file is the native Dioxus renderer for the split-pane pattern, which its doc comment says mirrors the web SplitPane organism. It also holds SplitFrame, the shared component that the dock layout uses for its own resizable splits. It sits among the organisms of the Dioxus renderer in the Rust shell.

The imports bring in shared_root_attrs, merge_class_name, cn, emit_event, number_value, object_value, target_point and TargetPoint, the renderer trait and view, the Dioxus prelude and orbital_core helpers. SplitPaneRenderer is a unit struct with an associated NAME constant.

```mermaid
flowchart LR
A[SplitPaneRenderer] --> B[SplitPane]
B --> C[SplitFrame]
C --> D[drag_ratio]
E[dock_layout] --> C
```

## drag_ratio
Lines: 20-29
drag_ratio takes a TargetPoint, a direction flag and a minimum size in pixels, and returns an Option of f64. The point holds the mouse position and the container size. The function picks x and width, or y and height, with a tuple in an if expression. It returns None when the extent is not positive, which stands for a container that has no size yet.

Otherwise it converts the minimum size to a percentage, capped at fifty so the two limits never cross, and returns the position as a percentage clamped between that minimum and its mirror. clamp on f64 keeps a value inside a range. The function is pub(crate), so dock_layout can reach it too.

## SplitFrame
Lines: 31-99
SplitFrameProps is a Props struct marked pub(crate). It holds the direction flag, the ratio, the minimum size, a resizable flag, three class strings, optional extra attributes, the left and right Elements and an on_ratio Callback of f64. The props default attribute makes attrs optional. Passing Elements as props lets a parent hand ready-made children to the frame.

The SplitFrame component destructures its input in one let statement. It keeps a dragging signal. The left pane gets an inline style that sets a width or height as a percentage. The handle is drawn only when resizable is true, and its onmousedown closure sets dragging. While dragging, a full-size overlay div catches mouse movement. Its onmousemove handler turns the event into a point with target_point, and calls drag_ratio through and_then, then passes the result to on_ratio. Mouse up and mouse leave end the drag. The overlay is needed so the mouse keeps being tracked when it leaves the thin handle.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Dragging : mousedown on handle
Dragging --> Dragging : mousemove calls on_ratio
Dragging --> Idle : mouseup or mouseleave
```

## The SplitPane component
Lines: 101-159
SplitPane reads a declared ratio and an optional onRatioChange event name. It keeps its own ratio signal. When the program listens, the pane is controlled: the displayed ratio is the prop and each drag emits the event with a ratio payload through emit_event. When it does not listen, the pane is uncontrolled and updates its own signal. The same Callback closure covers both with an if on a captured flag.

Left and right come from the props as nodes rendered by the view. The component mounts SplitFrame with direction, minimum size, resizable flag, class names merged from props, shared root attributes and the two sides. Missing sides become an empty rsx through unwrap_or. The DioxusPatternRenderer impl mounts SplitPane by the name split-pane.

## Tests
Lines: 161-299
ratio_tests checks drag_ratio against exact values, including clamping to the minimum at both ends, a vertical drag, and two control cases: a zero width gives None, and a container smaller than both minimums splits evenly.

dom_tests are compiled only with the native feature and off wasm. They build a registry with SplitPaneRenderer, render a spec in a Blitz document at 400 by 300, press the handle, drag to a position and release. thread_local statics with RefCell hold the collected events and props. One test expects 75 for a drag to 300 and 25 for a drag to 20, and checks that the overlay disappears after release. The other shows that a pane that is not resizable has no handle and reports nothing. The crate uses this file for the split-pane pattern and, through SplitFrame, for the dock layout.
