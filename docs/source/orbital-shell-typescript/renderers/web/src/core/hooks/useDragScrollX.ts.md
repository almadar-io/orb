## What this file is for
Lines: 1-11
useDragScrollX lets a user pan a sideways-scrolling strip by holding the mouse on empty space and dragging, the way a Trello board behaves. The doc comment says what it leaves alone: a press on a card, control or link, the wheel, and touch or trackpad swipes, which scroll natively. The hook returns a ref callback for the strip.

Two constants come first. CLICK_SLOP_PX is four pixels, the distance a mouse must move before a press counts as a drag. NOT_A_PAN is a long selector listing items, such as buttons, links, inputs and draggable cards, where a press must not start a pan.

The return type is a function taking an HTMLElement or null and returning void. That is the type of a ref callback.

## State and the press handler
Lines: 11-31
The hook stores the strip element in state with useState, and returns setStrip as the ref callback. Using state instead of a ref object means the effect re-runs when the element mounts. The effect returns early when disabled or when no strip exists.

onDown ignores any button other than the left one, and ignores presses whose target, checked with instanceof Element, matches NOT_A_PAN through closest. It remembers the start x, the starting scroll position and the current scroll-snap value. A local variable, moved, tracks whether the drag has started.

onMove computes the distance from the start. Until it exceeds the slop it returns, so a plain click is not affected. On the first real move it switches off scroll snapping, shows a grabbing cursor and disables text selection. It then sets scrollLeft to the starting position minus the distance.

## Release and cleanup
Lines: 33-55
onUp removes both window listeners. If no drag happened, it stops. Otherwise it restores snapping, cursor and selection, then installs a click listener in the capture phase, with once true, that cancels the click that would follow the mouse release. A zero millisecond timeout removes it if no click came. Window listeners are used for move and up so the drag continues when the pointer leaves the strip.

The effect adds the mousedown listener and returns a cleanup that removes it.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Pressed : mousedown on empty space
Pressed --> Dragging : move past 4 px
Dragging --> Idle : mouseup and click swallowed
Pressed --> Idle : mouseup no move
```

Board and column layouts elsewhere in the crate pass their strip through this hook.
