## What this file is for
Lines: 1-22
This file renders the svg-pulse pattern, a set of concentric circles that expand outward like a radar ping or ripple, with a dot at the centre. It is one of the svg atoms that can be a full svg or a group inside a larger svg. SvgPulseRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Ring specifications
Lines: 23-52
render reads the centre, the ring count, clamped to zero or more and cast to usize, the maximum radius, a colour, an animated flag with a default of true, and an opacity. The ring specs are built with a range and map. For ring i out of n, the radius is the share (i + 1) divided by n times the maximum radius. The opacity falls from about 0.4 for the first ring to lower values for the outer rings, and the animation delay is 0.6 seconds per ring, so the rings start one after another. The tuples of radius, opacity and delay are collected into a Vec with an explicit type. When animated is true, each ring gets a class that a stylesheet turns into an expanding animation.

## Root or group
Lines: 53-73
The asRoot flag, size and shared attributes follow the pattern of the sibling svg atoms. The group draws each ring as an unfilled circle with a stroke, a per ring opacity and an inline animation-delay style, then a small solid circle at the centre. The for loop destructures each tuple. When as_root is true, the group is wrapped in an svg with a view box, otherwise it is returned alone.

```mermaid
flowchart LR
A[ring count] --> B[radius opacity delay]
B --> C[circles]
C --> D[centre dot]
```

The registry, defined elsewhere, registers this renderer under the name svg-pulse.
