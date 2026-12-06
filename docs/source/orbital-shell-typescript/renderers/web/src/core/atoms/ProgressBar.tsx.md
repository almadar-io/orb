## What this file is for
Lines: 1-30
ProgressBar is an atom that shows how far something has progressed, in one of three shapes: a linear bar, a circular ring or a row of steps. The imports bring in A11yProps, domPassthrough, cn, the ColorToken type, the translate and format-context hooks, and formatValue from the lib folder.

Three exported types describe the choices. ProgressBarType is linear, circular or stepped. ProgressBarVariant lists six colors, where danger is kept as a compatibility alias for error, and ProgressBarColor is a type alias for the same union. A type alias just gives another name to a type.

## Props and class tables
Lines: 31-106
ProgressBarProps extends A11yProps and documents value, max, progressType, variant, color, showPercentage, showLabel, label, size, steps and className. Two pairs are aliases: color for variant and showLabel for showPercentage. Doc tags give the defaults.

colorClasses is a Record from each variant to a background class, so danger maps to the error class. circularSizeClasses is a plain object keyed by size.

## Shared computations
Lines: 108-137
ProgressBar is a React.FC with defaults for every optional prop. It reads a translate function and a format context. The percentage is the value over max, times 100, clamped between zero and a hundred with Math.min and Math.max. percentText formats the rounded number through formatValue with the percent kind and the locale context, which are defined elsewhere.

The effective color takes color first and then variant with nullish coalescing. The effective show flag combines both aliases with the or operator. progressSemantics is an object of ARIA attributes: role progressbar, current, minimum and maximum values, and a label that prefers the caller label, then the label prop, then a translated default. The role uses as const so its type is the literal string.

```mermaid
flowchart LR
A[value and max] --> B[percentage]
B --> C[linear]
B --> D[circular]
B --> E[stepped]
```

## Linear and circular variants
Lines: 139-224
The component branches on progressType with early returns. The linear branch draws an optional header with the label and percent text, then a track with a filled child whose width is the percentage.

The circular branch picks a radius from the size, then computes the circumference as two times pi times the radius, and a dash offset as the unfilled fraction of the circumference. An svg draws two circles: a muted background ring and a progress ring using strokeDasharray and strokeDashoffset, rotated minus ninety degrees so it starts at the top. The percent text, if enabled, sits centered over it.

## Stepped variant and fallback
Lines: 226-283
The stepped branch splits max into equal steps. activeSteps is the floor of the value over the step size, and partialStep is the fraction left over by the remainder operator. Array.from with a length builds one cell per step. A cell is full when its index is below the active count, partial when it is the next one and has a fraction, and empty otherwise. The width style follows from those cases with a nested ternary.

If no type matches, the function returns null. Other components in the crate render this atom wherever progress must be shown.
