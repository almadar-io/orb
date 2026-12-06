## What this file is for
Lines: 1-18
This file draws the stat display molecule for the SwiftUI renderers of the iOS shell: a metric card with a label, a large value, an optional trend arrow, a progress bar toward a target, an icon and a sparkline. The tier comment says molecules are grouped containers styled by tokens only.

StatDisplayMoleculeView is a struct that conforms to View. It stores props as an AnyCodable, the dynamic value type defined elsewhere, and onEvent, a closure that sends an event name and optional payload to the runtime. The theme is read from the environment with the Environment property wrapper, which pulls a value that an ancestor view injected.

At the start of body the view reads its inputs into constants: an error text, the click event name, size, variant, label, icon, and the sparkline data. The sparkline line shows a common Swift idiom: optional chaining with the question mark, a nil-coalescing default of an empty array, and compactMap to keep only the values that convert to Double.

## Compact and full layouts
Lines: 19-58
The content is a Group, and an if on the compact flag picks one of two layouts. The compact layout is a single HStack with a small icon, a caption label, the value, the trend text and a small sparkline when there are at least two points.

The full layout is an HStack with a left VStack and a right VStack. On the left sit an overline label, the value with the trend, and, when targetPercent is not nil, a ProgressBarRenderer. The right column holds a padded icon with a muted background and optionally a sparkline. The whole card gets padding chosen by size, a card background, a rounded clip, a border overlay and a shadow. The look prop decides between a flat shadow and the theme's card elevation.

```mermaid
flowchart LR
A[compact flag] -->|true| B[One row]
A -->|false| C[Card layout]
C --> D[Label and value]
C --> E[Icon and sparkline]
```

## Choosing between error, loading and tappable states
Lines: 59-72
After the Group is built, a chain of if statements chooses what to return. A non-empty error shows error-coloured text. The isLoading flag shows a SkeletonRenderer. With no click event the content is returned with combined accessibility children. Otherwise the content gets a Rectangle content shape so the whole area is tappable, an onTapGesture closure that calls onEvent with the click event and an envelope built by eventEnvelope containing the metric label, the isButton accessibility trait, and an atomAction modifier. The envelope helper and atomAction are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Content
Content --> Error : error text
Content --> Skeleton : isLoading
Content --> Tappable : click event
```

## Value, target and trend helpers
Lines: 74-103
The private value method renders a TypographyRenderer whose size depends on the card size and whose colour is the foreground unless the variant asks for a tone. The computed property composed builds the text: format the raw value, default to zero, append a slash and the max when max is above zero, then wrap with prefix and suffix. String interpolation with backslash and parentheses puts values inside strings.

targetPercent is an optional Double. The guard statement exits early with nil unless target is positive and the value parses as a Double; otherwise it returns the ratio clamped between 0 and 100 using min and max.

trendText is marked ViewBuilder so that an if without else can produce a view. It ignores a zero or non-finite trend. It decides whether the trend is good by comparing the sign with the trendPolarity prop, then shows an up or down arrow, the magnitude, and a percent sign when requested, coloured success or error.

## How the rest of the crate uses it
Lines: 106-113
StatDisplayRenderer is a ViewBuilder function returning AnyView, which hides the concrete type so that a registry elsewhere can hold all renderers under one signature. The unused modifier parameter keeps that signature uniform. Whatever table maps pattern names to these functions is defined outside this file.
