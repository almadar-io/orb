## What this file is for
Lines: 1-7
AlmadarSizes holds the Tailwind width scales that the SwiftUI renderers need to match the web look. The comment says the values were resolved from the tailwind-preset of the @almadar/ui package, converting rem to points by multiplying by 16 and keeping pixel values as they are. Only static lengths are included.

The comment also records a design decision: keyword and relative entries such as none, full, min, max, fit, prose, screen, auto, percentages and token-based variables are not lengths, so they are not members. In particular full means no cap, and a caller expresses it where it is used with infinity, not with a constant here. The type is an enum with no cases, the Swift way to make a namespace that cannot be instantiated, and every member is a static let of type CGFloat, imported from CoreGraphics.

```mermaid
flowchart LR
A[AlmadarSizes] --> B[maxW scale]
A --> C[w scale]
A --> D[minW scale]
A --> E[minWModal]
```

## Max width, width and min width scales
Lines: 8-94
The first group, maxW14 up to maxW96, are the numeric steps of the Tailwind scale: the number is a quarter of a rem unit times four, so 14 is 56 points and 96 is 384. Names with Px, 0_5, 1_5, 2_5 and 3_5 cover the tiny steps, where an underscore stands for a decimal point because Swift names cannot contain one. The named steps maxWXs to maxW7xl run from 320 to 1280, and the maxWScreen members repeat the breakpoint values from the breakpoints file.

The second group, w14 to w3_5, gives the same numeric steps for fixed widths, and the third, minW14 to minW3_5, gives them for minimum widths. The numeric values are identical across groups, because Tailwind uses one spacing scale for all three. The last four, minWModalSm, Md, Lg and Xl, are 400, 520, 600 and 700, the minimum width of a modal dialog.

```mermaid
flowchart LR
A[maxW14 56] --> B[maxW96 384]
B --> C[maxWXs 320]
C --> D[maxW7xl 1280]
D --> E[maxWScreen2xl 1536]
```

## How the renderers use it
Lines: 94-94
The renderers read these constants where a pattern needs a width cap. Which renderers use which member is not shown in this file.
