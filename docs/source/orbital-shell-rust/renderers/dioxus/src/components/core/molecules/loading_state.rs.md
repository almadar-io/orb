## What this file is for
Lines: 1-18
This file renders the loading-state pattern for the Dioxus renderer: a spinner with an optional title and a message, either inline or over the whole page. On native builds it can also draw a boot loader that covers the viewport until every scene has drawn. LoadingStateRenderer is a unit struct.

The helper typography builds a typography spec with a ValueMap. It inserts the type, variant, content, color and class keys and returns Value::Object.

## The render method
Lines: 20-68
The first statement carries a cfg attribute, so it exists only on native builds that are not WebAssembly. If the untilReady prop is true, it returns a BootLoader component. Conditional compilation attributes on statements remove code from other builds, so the web build never sees the native module.

For the normal case, the code reads an optional title, a message with a translated default and a fullPage flag. A full-page loader gets a fixed overlay class with a blurred background. A spinner spec is built with a ValueMap, and a title spec exists only when a title was given, through map on an Option. The message has a smaller top margin when a title is shown above it. The output is a wrapper with a data attribute and shared root attributes, a column holding the spinner, the optional title and the message, all drawn through the registry.

```mermaid
flowchart LR
A[props] --> B{untilReady}
B -->|yes native| C[BootLoader]
B -->|no| D[spinner and text]
```

## The boot loader
Lines: 70-113
BootLoader is a component declared with the component attribute macro, native only. It keeps a signal that a watcher in the game module bumps when scene readiness changes. use_hook registers the watcher once and use_drop removes it when the component goes away. Reading the signal, even with the result ignored, makes the component re-render on change.

A Rc of a Cell of bool, kept by use_hook, remembers whether the loader has lifted. When the loader should not cover the page, the component marks itself lifted and returns an empty element. Otherwise it reads the title, the message, the rotating lines, the timing and the colors, builds an inline style for a fixed full-screen cover and draws the title, the lines, three dots and the message.

## The cover rule and the rotating lines
Lines: 115-139
loader_covers returns true only when the loader has not lifted and the page is not ready. Once the loader lifts, it never comes back, even if readiness drops again, for example during a scroll. The doc comment gives that reason.

LoaderLines shows one line at a time. It keeps the index in a signal and starts a future with use_future, an async block that loops forever: it waits for the delay from a timer in the crate, then moves to the next index with a remainder, so the list wraps around. peek reads the signal without subscribing. The component shows the line at the current index.

## Test and use
Lines: 141-152
One test, compiled for native tests only, checks all four combinations of the lifted and ready flags for loader_covers. The registry module registers LoadingStateRenderer under loading-state. Other renderers, such as the document viewer and the gantt chart, draw a loading-state spec by name when their data is loading.

```mermaid
stateDiagram-v2
[*] --> Covering
Covering --> Lifted : scenes ready
Lifted --> Lifted : readiness drops
```
