## What this file is for
Lines: 1-16
This file renders the meter pattern, a gauge that shows a value inside a range. Its comment says it mirrors the web Meter.tsx. MeterRenderer is a unit struct with an associated constant NAME set to meter. An associated constant lives on the type through an impl block and is used as Self::NAME.

Unlike the menu renderer, this one builds no HTML for most variants. It builds pattern specs, which are plain Value trees, and hands them back to the registry to render. Only the radial variant writes SVG directly.

```mermaid
flowchart LR
A[props Value] --> B[thresholds_of]
A --> C[percentage]
B --> D[color_for]
C --> E[card spec]
D --> E
```

## Thresholds and colors
Lines: 17-62
Threshold is a private struct with a value, a color and an optional label. thresholds_of reads the thresholds array from the props. It uses filter_map, where the closure returns Option and the question mark operator ends the closure early with None when a field is missing, so incomplete entries are dropped. When no array exists it falls back to three defaults, at 30, 70 and 100, using error, warning and success colors.

color_for turns a value into a percentage and finds the first threshold whose limit is at or above it. find returns an Option, or(thresholds.last()) supplies the last one if none matched, and unwrap_or_else gives a primary color when the list is empty. number_text simply formats a number.

## Action badges
Lines: 63-102
action_badges takes a slice of Values and the current value. It returns Option<Value>, with None for an empty list. For each action it builds a badge spec, then wraps it in a layout box spec. If the action has an event, the box gets action and actionPayload fields, so a click sends the event with the current value. The badges are gathered with collect into a Vec and placed in an hstack spec.

## Render: loading, error and values
Lines: 103-168
render handles the early cases first. If isLoading is true it returns a loading-state spec rendered by the registry. If props has an error with a message it returns an error-state spec. Returning early from a function with a different branch is the idiomatic way to keep the main path flat.

Then it reads min, max, value, label, unit, variant and showValue with defaulting helpers. The percentage is clamped between 0 and 100, and a range of zero or less yields 0 to avoid dividing by zero. The value text drops the decimal if fract is zero, otherwise uses one decimal. Accessibility attributes such as role meter and aria-label are collected into a Vec of pairs.

## Building the card and header
Lines: 169-199
card and header are closures. A closure is an anonymous function that can capture variables from its scope. card clones the passthrough fields, adds className and children, and returns a card spec. label_text and value_text are small closures over typography_spec. header returns None when there is neither a label nor a shown value, so callers can extend a Vec with an Option directly.

## The radial variant
Lines: 200-254
The radial variant picks size, stroke and font size from the size prop with a match on a string slice. Tuple patterns return three values at once, and the underscore arm is the default. It computes the circle radius, circumference and dash offset from the percentage, which is how a stroke dash draws part of a ring. The result is an rsx block with two SVG circles, a muted track and a colored arc, and the numeric text laid over the center. It returns directly from this branch.

```mermaid
stateDiagram-v2
[*] --> Loading : isLoading
[*] --> Error : error message
[*] --> Radial : variant radial
[*] --> Segmented : variant segmented
[*] --> Linear : default
```

## Segmented and linear variants
Lines: 255-360
The segmented variant makes a number of small boxes, with the first few active based on the rounded percentage. Active boxes get a background color computed from the threshold at their position. If any threshold has a label, a row of captions is added below.

The default linear variant is a rounded track with an inner bar whose width is the percentage. Below it an hstack shows the min and max with the unit. Action badges follow. Both branches end up in a vstack, wrapped by card, and the final registry.render_spec call renders it.

## How the crate uses it
Lines: 360-360
The molecules mod file declares this module and the registry maps the name meter to MeterRenderer. The helpers it relies on, such as cn, layout_box_spec and the get_ functions, come from the renderer module and orbital_core client helpers.
