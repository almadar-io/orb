## What this file is for
Lines: 1-40

ControlButton is a game atom for on-screen controls, such as a direction pad or an action button on a touch device. It reports both press and release, since games need to know when a button is held and when it is let go.

The imports are React, the A11yProps, EventKey and Asset types from the core package, domPassthrough, cn, the event bus hook, resolveIcon and IconInput, and the Button, Box, Typography and GameIcon atoms. It starts with a 'use client' directive.

ControlButtonProps extends the aria attributes using Omit and A11yProps. It has an optional sprite asset, a label, an icon, and three style props whose types are a union of literal strings followed by the open string type, such as sm, md, lg, xl or string. The trailing string keeps the type open so generated programs can pass any text, and the code later falls back to defaults for unknown values. It also has onPress and onRelease callbacks, declarative pressEvent and releaseEvent keys, a pressed flag that lets the caller control the visual state, a disabled flag and a class name.

## Style tables
Lines: 42-59

Three plain objects map the size, shape and variant names to class strings. They are ordinary object literals, not typed Records, so looking up a value with an arbitrary string requires a cast to keyof typeof the object, which the component does later, and it adds a fallback with the nullish coalescing operator in case the key does not exist. The lg size uses w-18 and h-18, which are not standard Tailwind spacing values, so those classes may have no effect unless the project's theme defines them.

## Press handling
Lines: 61-112

ControlButton destructures its props with defaults of medium size, circle shape and secondary variant. It gets the event bus and keeps an internal pressed flag in state. The visual pressed state is the pressed prop when given, else the internal flag, using the nullish coalescing operator, which gives the same controlled and uncontrolled pattern as in input components.

Three handlers are wrapped in useCallback, each listing its dependencies. handlePointerDown calls preventDefault, returns when disabled, sets the flag, emits UI plus the press event with an empty payload when one is set, and calls onPress with optional call syntax. handlePointerUp does the same in reverse for release. handlePointerLeave handles a drag off the button: if the button was pressed it releases it and emits the release event, so a held control cannot stay stuck when the finger slides away. It reads the internal flag, not the visual one. The unused event parameter e is accepted but not used.

Pointer events unify mouse, touch and pen, so one set of handlers covers all input types.

## Rendering
Lines: 114-154

The component returns a Button with the passthrough attributes and the three pointer handlers. It prevents the context menu so a long press on touch devices does not open one. The class list sets a centered flex box, no text selection, touch-none so the browser does not scroll or zoom on touch, a small scale on active, then the size, shape and variant classes with their fallbacks, a brighter look when pressed and a dimmed look when disabled.

The content is a three-way choice: a sprite asset through GameIcon, an icon, or the label. A string icon is checked with a regular expression for plain icon-name characters. If it matches, resolveIcon looks it up as an icon name, and otherwise the string is shown as it is, which allows an emoji. A component icon is rendered directly through an immediately invoked function that assigns it to a capitalized variable. displayName is set at the end.

```mermaid
stateDiagram-v2
[*] --> idle
idle --> pressed : pointerdown
pressed --> idle : pointerup
pressed --> idle : pointerleave
```

How the crate uses it: it is listed in the generated component registry under its own name, and ControlGrid, a game molecule listed next to it in the registry imports, is the natural place a set of these is composed.
