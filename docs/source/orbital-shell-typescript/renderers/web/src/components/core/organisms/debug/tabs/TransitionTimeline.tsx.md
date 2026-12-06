## What this file is for
Lines: 1-30

TransitionTimeline draws a vertical timeline of state machine transitions. For each one it shows the trait name, the from and to states, the event that triggered it, the guard result if any, the results of the effects it ran (green for executed, red for failed), and a timestamp. The header lists these.

The imports bring in the TransitionTrace and EffectTrace types from the verification registry in lib, Badge, Typography, EmptyState, Checkbox, the translation hook and pressableProps. TransitionTimelineProps holds the list of transitions. EFFECT_STATUS_VARIANT is a Record from an effect status to a badge variant: executed is success, failed is danger and skipped is warning.

## The effect badge
Lines: 31-48

EffectBadge is a small component taking an effect. It looks up the variant and falls back to the default through the or operator, and picks an icon with a nested conditional: a check for executed, a cross for failed and a dash otherwise. It renders a pill with a Badge, the effect type, and, when the effect has an error string, the error text, truncated by CSS with the full text in the title attribute.

## State and effects
Lines: 50-80

TransitionTimeline holds a ref to the scroll container, an autoScroll flag and the id of the expanded transition, which is a string or null. An effect scrolls the container to the bottom when the number of transitions changes and auto scroll is on. When there are no transitions an EmptyState is returned. formatTime builds a time of day with toLocaleTimeString and adds milliseconds by hand with padStart.

The hooks are all called before the early return, so the order is the same every render.

## The timeline
Lines: 82-183

The code makes a reversed copy of the transitions with the spread syntax and reverse. Copying matters here because reverse changes an array in place, and the prop must not be changed. A comment says the display is newest first while the timeline is meant to go oldest at top, and the code reverses regardless, so the comment and the behavior describe different things.

A header row shows the count and the auto scroll checkbox. Each trace becomes a row. The code works out whether the row is expanded, whether any effect failed with some, and whether all effects ran with every. The row's border and dot color depend on those flags. The row is made clickable by spreading pressableProps, which adds the click and keyboard handling, and it toggles the expanded id between this trace and null. The main row shows the time, the trait badge, the from and to states, the event badge, an optional guard badge, and the effect count.

When expanded, each effect is drawn with EffectBadge, its arguments as JSON truncated by CSS, and its duration in ms when known. displayName is set at the end.

```mermaid
stateDiagram-v2
[*] --> collapsed
collapsed --> expanded : click row
expanded --> collapsed : click row
```

How the crate uses it: the debug index re-exports it. RuntimeDebugger uses it in the timeline tab, and VerifyModePanel uses it as the body when no schema is available.
