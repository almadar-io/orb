## What this file is for
Lines: 1-10
This file defines useKeyMapEvents, a small hook that turns keyboard presses into semantic events on the event bus. A key map is a record from a key spelling to an event key. When a keydown or keyup matches, the hook emits UI: followed by the event name. The doc comment says this is the same contract as the game canvases' keyMap, that listening is window-wide so there is no focus gate, and that keystrokes inside inputs never route.

The imports are the EventKey type from core, the useEventBus hook from the renderer's core module, and resolveKeyMapEvent from the lib folder. The matching rules, such as how Mod, Shift and Alt prefixes are read, live in that lib function and are not in this file.

## The stable map trick
Lines: 11-18
The function takes two optional maps, one for keydown and one for keyup, and returns void. A comment explains the problem: a parent that passes a fresh literal each render would make an effect re-attach its listeners every frame and drop key presses in the gap.

To avoid that, each map is turned into a JSON string, or null when absent. useMemo with that string as the dependency returns the original map object, but only recomputes when the content changes. The memo callback closes over the map, and the lint-visible dependency is the string. This is a way to compare by value in a hook system that compares by reference.

## Attaching window listeners
Lines: 20-40
The effect returns early when both maps are absent. Otherwise it defines onDown and onUp. Each asks resolveKeyMapEvent for an event name given the map and the keyboard event. On keydown, a match emits on the bus with an empty payload and calls preventDefault, so the browser does not also act on the key. On keyup it emits but does not prevent default.

Both are added to window with addEventListener, and the effect returns a cleanup that removes them. Cleanup functions run before the next effect and on unmount, which stops listeners from piling up. The dependencies are the two stable maps and the bus.

```mermaid
sequenceDiagram
window->>onDown: keydown
onDown->>resolveKeyMapEvent: map and event
resolveKeyMapEvent->>onDown: event name
onDown->>eventBus: emit UI event
```

## How the crate uses it
Lines: 40-40
The hook has no return value; its effect is on the bus. Components that declare a keyMap call it, and the listeners of the emitted UI events are defined elsewhere.
