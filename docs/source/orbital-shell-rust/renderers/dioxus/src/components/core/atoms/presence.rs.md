## What this file is for
Lines: 1-17
This file renders the presence pattern. A presence wrapper keeps its children mounted while an exit animation plays, then unmounts them and reports that with an event. Without it, content that is hidden would disappear instantly with no time to fade out. The timer module is imported only for native builds, through cfg attributes.

PresenceRenderer is a unit struct, implemented at the end of the file.

## Finishing an exit
Lines: 18-23
finish_exit takes a Signal of bool, an optional EventSink and an optional event name. If the signal is still true, using peek so there is no subscription, it sets it to false and calls emit_empty_event. The check makes the function safe to call twice, because the animation end and a timeout may both call it.

## The PresenceFrame component
Lines: 24-84
PresenceFrame is a component with props show, animate, animation, class, on_exited, sink and children. It keeps the previous value of show in a shared cell made by use_hook, a mounted signal that starts equal to show, and a generation signal.

When show changes, the generation is incremented. If show became true, the component mounts. If it became false and there is no animation, an async task finishes the exit at once through spawn. If it is animated, then on native builds a task waits one second with Delay and finishes the exit only if the generation is unchanged, a safety timeout in case the animation end event never arrives. On other builds the exit finishes at once. The generation check stops an old timer from unmounting content that came back.

When the component is no longer mounted, it renders nothing. Otherwise a motion class named for the animation, in or out, is added, and the div handles onanimationend by finishing the exit when show is false.

```mermaid
stateDiagram-v2
[*] --> Mounted
Mounted --> Exiting : show false
Exiting --> Unmounted : animation end
Unmounted --> Mounted : show true
```

## The renderer
Lines: 85-108
render reads show, animate, an animation name defaulting to fade, the class, and the onExited event name. It renders the children into an Element and then a PresenceFrame with all of those. The registry, defined elsewhere, registers the renderer as presence.
