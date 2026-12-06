## What this file is for
Lines: 1-26
This file defines ControlGrid, a molecule for on-screen touch controls. The comment says it unifies two older components: ActionButtons, an arbitrary set of buttons, and DPad, a directional pad. One prop, kind, selects which: actions for a configurable button set with press and release tracking, dpad for a four-direction pad with optional diagonals.

It builds on ControlButton from the atoms folder, Box, cn, domPassthrough, useEventBus and useTranslate from the core folder, and core types such as EventEmit, EventKey and Asset. ControlGridKind is a union of dpad and actions, and ControlGridButton has an id and optional label, icon, assetUrl and variant. The variant is typed as three names or a string. DPadDirection is a union of eight direction names.

```mermaid
flowchart LR
A[ControlGrid] --> B[ControlButton]
A --> C[useEventBus]
D[handlePress] --> C
E[handleRelease] --> C
```

## The props
Lines: 28-56
ControlGridProps extends the aria attributes minus A11yProps and A11yProps. Besides kind there are buttons, layout, includeDiagonals, onAction and an actionEvent with payload id and pressed. For the pad there are onDirection, directionEvent, and two maps typed as Partial of Record from DPadDirection to EventKey: directionEvents for presses and directionReleaseEvents for releases. A Partial Record lets a board list only the directions it needs. The comments say this lets the pad emit the same semantic intent events as the keyboard, so the state machine does not care about the input device. There are also directionAssets, size, disabled, visibility and className. Visibility defaults to auto, which shows the controls only on coarse pointer devices.

## Constants
Lines: 58-87
sizeKey maps each size to itself with an as const assertion, which keeps the literal types. layoutClass has the flex or grid classes per layout, and dpadSizeMap has the gap and width per size. arrowIcons is a Record from every DPadDirection to a Unicode arrow, so adding a direction without an arrow would be a compile error. DEFAULT_BUTTON_KEYS is a readonly array of three buttons whose labels are translation keys, with a type built from Omit of ControlGridButton plus a labelKey.

## State and handlers
Lines: 89-155
The function returns a JSX element or null. When buttonsProp is missing, the defaults are mapped with t to produce labels. The active set of pressed ids is state holding a Set, and coarse is state initialised lazily from window.matchMedia for a coarse pointer, guarded so it is safe without a window.

An effect listens for changes of that media query when visibility is auto, and removes the listener on cleanup. handlePress adds the id by copying the Set, because React state must be replaced and not mutated. It emits the action event on the bus as UI: and the event name, calls onAction, and for a pad looks up the semantic event for that direction and emits it, then emits the direction event and calls onDirection. handleRelease does the mirror image, deleting the id from a copy and using the release map. The id is cast to DPadDirection, which is safe only because pad ids are directions.

```mermaid
sequenceDiagram
ControlButton->>ControlGrid: onPress id
ControlGrid->>ControlGrid: add id to active set
ControlGrid->>EventBus: UI action event
ControlGrid->>EventBus: UI semantic direction event
```

## Rendering the pad
Lines: 157-194
When visibility is auto and the device is not coarse, the component returns null. For a pad, dir builds a ControlButton showing a sprite asset or an arrow, with pressed state from the active set. The cell function decides whether to render a button or an empty Box: a diagonal needs includeDiagonals, and when a directionEvents map exists only directions in the map get a button, so a steer-only board gets a two-button pad and not a four-way cross with dead cells. The pad is a three-column grid with a decorative middle cell.

## Rendering the actions
Lines: 196-239
For the diamond layout with exactly four buttons, the array is destructured into top, right, bottom and left, and placed in a three by three grid with empty Boxes in the corners. The diamond code repeats the same ControlButton props four times. Otherwise the buttons are mapped in a row or column by the layout class with a key per id. The file ends with a displayName. How it is mounted is defined elsewhere, and its events feed the program through the shared event bus.
