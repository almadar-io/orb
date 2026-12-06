## What this file is for
Lines: 1-67

This file defines the Meter molecule, a gauge that shows one number inside a range. It sits in the web renderer's molecules folder, one level above the atoms (Card, Typography, Badge, Box, VStack, HStack) that it composes. The header comment says it is a pure molecule: it takes no entity prop and fetches nothing, so the host feeds it plain values.

The file starts with a 'use client' directive, which marks it as client-side code for bundlers that split server and client modules. Most imports come from a shared core barrel, and the type imports (UiError, A11yProps, EventKey) are marked with import type, which TypeScript erases at compile time.

MeterVariant is a union of three string literals, so a variant can only be one of those three. MeterThreshold and MeterAction are small interfaces. MeterProps extends A11yProps, which means it inherits the accessibility attributes defined in the core package, and then adds optional fields. A question mark after a field name makes it optional.

```mermaid
flowchart LR
A[MeterProps] --> B[MeterVariant]
A --> C[MeterThreshold]
A --> D[MeterAction]
A --> E[A11yProps]
```

## Defaults and the color helper
Lines: 68-93

DEFAULT_THRESHOLDS is a module-level constant array of three thresholds at 30, 70 and 100 percent. Their colors are CSS variable references such as var(--color-error), so the theme decides the real color.

getColorForValue is a plain function, not a hook. It converts the value into a percentage of max and walks the thresholds in order with a for...of loop. The first threshold whose value is at or above the percentage wins. If none match, it falls back to the last threshold's color through optional chaining and the nullish coalescing operator, which yields the right side only when the left side is null or undefined.

radialSizes is an object keyed by the size names. Each entry holds a pixel size, a stroke width and a font size for the radial variant.

## The component, hooks and derived values
Lines: 94-165

Meter is typed as React.FC<MeterProps> and is defined with an arrow function whose parameters are destructured, with defaults written inline. The rest syntax at the end gathers every prop that was not named. The aria-label prop is renamed to ariaLabel during destructuring, because a hyphenated name cannot be a variable.

The body calls hooks: useEventBus, useTranslate, useCallback and useMemo. React requires that hooks run in the same order on every render, which is why all of them sit above the early returns. handleAction is wrapped in useCallback so its identity stays stable while eventBus and value are unchanged. When an action has an event, it emits a string built as UI: plus the event name, with the current value as payload.

safeVal falls back to zero with the nullish operator. Three useMemo calls compute percentage (clamped between 0 and 100, and zero when the range is not positive), activeColor, and displayValue, which prints integers as they are and other numbers with one decimal place.

meterProps is an object of ARIA attributes with role meter, the min, max, current value and a text form. The as const on the role keeps the literal type.

Then two early returns handle isLoading and error. They return the LoadingState and ErrorState molecules, so the three visual variants never need to think about those cases.

## The radial and segmented variants
Lines: 166-293

The function picks a variant with plain if statements. For radial, it reads the dimensions from radialSizes, computes the circle radius, and derives the circumference as two times pi times the radius. The progress ring uses strokeDasharray equal to the circumference and strokeDashoffset equal to the unfilled part, which is the standard way to draw a partial circle in SVG. The SVG is rotated by minus ninety degrees so the arc starts at the top.

Conditional rendering with the and operator draws a label only when it is truthy. Actions are mapped to Badge elements, each with an onClick that calls handleAction. The key is the array index, which is acceptable because the list never reorders.

The segmented variant computes how many segments are active by rounding the percentage times the segment count. Array.from with a length builds a list to map over. Each active segment asks getColorForValue for its own color. Threshold labels are drawn only when at least one threshold has a label, checked with Array.prototype.some.

```mermaid
stateDiagram-v2
[*] --> LoadingState : isLoading
[*] --> ErrorState : error
[*] --> radial : variant radial
[*] --> segmented : variant segmented
[*] --> linear : default
```

## The linear variant and how the crate uses the file
Lines: 294-352

The last return is the default linear bar. A track Box is full width with rounded corners, and an inner Box has its width set to the percentage and its background set to activeColor through the style prop. Beneath it, minimum and maximum captions are drawn, and the actions row repeats the Badge pattern from the radial variant.

Meter.displayName is set at the end so React developer tools show a readable name. The file has one named export, Meter, plus the exported types.

How the rest of the crate uses this file is defined elsewhere. From this file alone, Meter takes only props, reads the event bus through a hook, and emits UI: events, so a render-ui description can mount it without Meter knowing about entities.

```mermaid
sequenceDiagram
Badge->>handleAction: onClick
handleAction->>eventBus: emit UI event
```
