## What this file is for
Lines: 1-42
Image is the web renderer's atom for pictures. It wraps the native img element and adds typed choices for fit, aspect ratio, corner rounding and crop position. It imports domPassthrough, React, two types from the core package (A11yProps and AssetUrl) and the cn class joiner.

Four string literal unions are exported: ImageFit, ImageAspect, ImageRounded and ImagePosition. A union of literals lets the compiler reject any value that is not on the list. ImageProps extends A11yProps and documents every field. The src field is typed AssetUrl, a core type, rather than a bare string. The doc tags name alt as the accessible name and img as the role.

## Lookup tables
Lines: 44-76
Four constants, fitClass, aspectClass, roundedClass and positionClass, are Records keyed by the unions above. A Record with a union key must list every member, so adding a new union value without a class is a compile error. Some entries are an empty string, meaning no class is added. A few use Tailwind arbitrary values, such as a calc on a radius variable.

```mermaid
flowchart LR
A[fitClass] --> E[Image]
B[aspectClass] --> E
C[roundedClass] --> E
D[positionClass] --> E
```

## The component
Lines: 78-118
Image is a React.FC with defaults: cover fit, automatic aspect, medium rounding, no border, lazy loading and a centered position. If src is empty it returns null, so nothing broken is drawn.

The img element receives src, srcSet and sizes. fetchPriority is high only when priority is true, and otherwise undefined, which React omits. The role is presentation when alt is an empty string, which marks the image decorative, and otherwise the caller role. Loading becomes eager for priority images. Decoding is async. The class list combines a base, the four lookups, an optional border using the short circuit and, and the caller className.

Other atoms and molecules in the crate render this component for pictures.
