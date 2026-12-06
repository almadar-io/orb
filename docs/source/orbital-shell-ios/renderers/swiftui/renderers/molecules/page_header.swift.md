## What this file is for
Lines: 1-17
This file renders the page header molecule: breadcrumbs, a back button, an icon, a title with a status badge, a subtitle and action buttons that collapse into an overflow menu. It belongs to the iOS shell's SwiftUI renderers in the molecules tier.

PageHeaderMoleculeView is a struct conforming to View with props, onEvent, the theme and the horizontalSizeClass environment value. The body reads the breadcrumbs, a status, and the actions filtered with AtomKit.actionable. The number of visible actions is one on a compact screen and two otherwise. The subtitle comes from a scalar value.

## The layout
Lines: 18-58
A vertical stack holds optional breadcrumbs through BreadcrumbRenderer, an AtomFlowLayout row, and the child nodes. The flow layout wraps its two groups onto separate lines when space is short.

The first group has an optional back button, whose event defaults to BACK, then a column with an optional icon, an h1 title, a status badge and a muted subtitle. The second group shows the first visible actions with prefix and enumerated, each through ButtonRenderer. Using Array of enumerated gives an offset and element pair, and the offset serves as the ForEach id.

If more actions exist than fit, a Menu holds the rest, with dropFirst skipping those already shown, and its label is a more-horizontal icon with a minimum tap size. The verificationId modifier marks it for tests.

```mermaid
flowchart LR
A[Breadcrumbs] --> B[Back and title]
B --> C[Visible actions]
C --> D[Overflow menu]
D --> E[Children]
```

## Status and action props
Lines: 60-79
The status function returns an optional tuple of label and variant. It reads the status prop, which can be a plain string, giving the default variant, or an object with a label and variant. An empty label yields nil, so no badge is drawn.

The actionProps function routes an action through AtomKit.route, defined elsewhere, to get an event and payload. It then builds button props: the variant defaults to primary for the first action and secondary for the rest, with label, icon, loading and disabled flags taken from the action or the whole header.

```mermaid
stateDiagram-v2
[*] --> NoStatus
NoStatus --> Text : string status
NoStatus --> Object : label and variant
```

## The public renderer
Lines: 81-88
PageHeaderRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The renderer registry, defined elsewhere, calls it.
