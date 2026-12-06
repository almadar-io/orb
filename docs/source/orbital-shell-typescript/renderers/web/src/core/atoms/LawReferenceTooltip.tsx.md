## What this file is for
Lines: 1-45
LawReferenceTooltip is a tooltip atom made for inspection forms. It shows a law name, an article number and clause text when the user hovers or taps a trigger. It imports Box, VStack, Typography and Divider from sibling atoms, plus the translate and tap-reveal hooks.

LawReference is an exported type alias for an object with law, optional lawName, article, optional clause and optional link. LawReferenceTooltipProps extends A11yProps with the reference, children, a position of top, bottom, left or right, and className.

## Position tables
Lines: 47-67
positionStyles and arrowStyles are plain objects keyed by position that hold Tailwind classes. The arrow styles use border tricks: one colored border and three transparent borders draw a triangle. They are not typed as Records here, so indexing is checked against the literal keys.

## State and timing
Lines: 69-114
The component takes position top by default. State and refs include isVisible, a timeoutRef typed with NodeJS.Timeout or null, and a triggerRef to the wrapper. handleMouseEnter clears any pending timer and starts a 200 millisecond one before showing, which avoids flicker on quick passes. handleMouseLeave clears it and hides immediately.

Touch devices have no hover, so useTapReveal, defined elsewhere, returns revealed and triggerProps. The tooltip is open when either is true. An effect with an empty dependency list returns a cleanup that clears the timer on unmount, so no timer outlives the component.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Waiting : mouse enter
Waiting --> Shown : 200 ms
Shown --> Hidden : mouse leave
```

## Rendering
Lines: 116-202
The wrapper is a Box rendered as a span with relative positioning and inline-block display, with mouse, focus and pointer handlers. Focus and blur reuse the hover handlers, so keyboard users also see the tooltip. When open, a positioned Box with role tooltip holds a VStack. It contains a header with law and article, the optional law name, a Divider and clause for the clause, and a link that opens in a new tab with noopener and noreferrer and stops click propagation. A small span draws the arrow.

Conditional parts use the and operator, and a fragment groups the divider with the clause. Forms elsewhere in the crate wrap law citations with this atom.
