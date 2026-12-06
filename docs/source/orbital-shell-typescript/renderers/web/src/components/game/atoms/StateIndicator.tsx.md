## What this file is for
Lines: 1-17
This file defines StateIndicator, a pill that shows the state of something, such as a creature or a process, with an icon and a label. It uses Box, Icon and GameIcon from the shared core folder and the Asset type from @almadar/core.

StateStyle is an exported interface with an icon and a background class. DEFAULT_ASSET_URL is a constant of the type Asset with a url, a role and a category. Its URL points at a hosted chest image, so by default every indicator shows a sprite unless the caller passes something else.

```mermaid
flowchart LR
A[StateIndicatorState] --> B[DEFAULT_STATE_STYLES]
B --> C[StateIndicator]
D[isKnownState] --> C
E[STATIC_STATES] --> C
```

## States and styles
Lines: 19-77
StateIndicatorState is a union of twelve state names. StateIndicatorProps types state as that union or a string. In TypeScript, a union with the plain string type collapses for checking, but the named part still helps editors. Optional props are assetUrl, label, size, animated, stateStyles for overrides, and className.

DEFAULT_STATE_STYLES is a Record keyed by the union, so the compiler demands an entry for every state. Each entry has an emoji or symbol and a theme background class. DEFAULT_STYLE is the fallback with a question mark. STATIC_STATES is a Set of idle and done, which do not pulse.

isKnownState is a type guard: its return type is s is StateIndicatorState, so after a true result the compiler narrows the string. It tests with the in operator against the default table. SIZE_CLASSES is a Record from the size union to class strings.

## The component
Lines: 79-93
The function gives defaults: the default asset, idle, medium and animated. If stateStyles is given, it spreads the defaults first and the overrides second into a merged Record, so a custom entry wins. It narrows the state with the guard, to null if unknown. The config is the merged entry or the default style, and the label is the label prop or the state text.

## Rendering
Lines: 95-122
An inline-flex Box gets the colour class, the size class and animate-pulse when animated is true and the state is unknown or not in the static set. Inside, one span holds the icon. A nested conditional picks the asset sprite first, then for a string icon a test with a regular expression decides whether it is an icon name made of letters, digits and dashes, which goes to Icon, or else a literal emoji string, or for a non-string an Icon with an icon object. The second span holds the label. Because assetUrl has a default, the symbol branches are reached only when a caller passes an explicitly falsy value such as null. The file ends with a displayName and a default export.

```mermaid
classDiagram
StateIndicatorProps --> StateStyle : stateStyles
StateIndicatorProps --> Asset : assetUrl
StateIndicatorProps --> StateIndicatorState : state
```

## How the crate uses it
Lines: 120-122
Users of the component are defined elsewhere. The exported StateStyle type is meant for callers that supply stateStyles.
