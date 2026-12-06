## What this file is for
Lines: 1-11
This small file renders the aside pattern, a side note block. It sits in the atoms tier of the iOS SwiftUI renderers. AsideAtomView is a View struct with props, an onEvent closure and the theme read from the environment through the Environment property wrapper.

## The body
Lines: 12-21
The body is a VStack, left aligned, with spacing from the theme's space2. Inside, AtomChildren renders the children prop; that helper is defined elsewhere. The modifiers stretch it to full width, pad it with space3, fill the background with the theme's surface color, and clip it to the container shape with atomClip.

For accessibility it becomes one element that contains its children, labeled with the aria-label prop. Modifiers in SwiftUI wrap the view they follow, so the order matters: padding before background means the background covers the padding.

```mermaid
flowchart LR
A[AsideAtomView] --> B[VStack]
B --> C[AtomChildren]
```

## The renderer
Lines: 24-31
AsideRenderer has the signature every pattern renderer shares: props, a modifier view and an escaping event closure. It returns the atom wrapped in AnyView, which hides the concrete type. CorePatternRegistry maps aside to it.

```mermaid
flowchart LR
A[CorePatternRegistry] --> B[AsideRenderer]
B --> C[AsideAtomView]
```
