## Responsive breakpoints as constants
Lines: 1-9
This file defines the screen width thresholds the SwiftUI renderers use to choose a layout. It imports CoreGraphics only for the CGFloat type, the floating point number Apple's drawing and layout APIs use.

AlmadarBreakpoints is an enum with no cases. In Swift, an enum without cases cannot be instantiated, so it works as a namespace that groups constants and cannot be created by mistake. Each member is a static let, a constant belonging to the type itself: sm is 640, md is 768, lg is 1024, xl is 1280 and xxl is 1536. These match the Tailwind width steps the web renderer uses, and the values are in points. Code elsewhere reads them as AlmadarBreakpoints.md and compares them with the available width. This file does not say which renderers do so.

```mermaid
flowchart LR
A[sm 640] --> B[md 768]
B --> C[lg 1024]
C --> D[xl 1280]
D --> E[xxl 1536]
```
