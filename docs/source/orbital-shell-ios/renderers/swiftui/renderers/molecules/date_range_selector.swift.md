## What this file is for
Lines: 1-38
This file draws a compact date range selector on iOS: a row of small buttons such as 1W, 1M, 3M and 1Y. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DateRangeSelectorMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and a State string named chosen. The init seeds chosen from the selected prop, defaulting to month, through the underscore wrapper name.

The choices property returns a list of labelled tuples. It converts the options prop with AtomKit.options, defined elsewhere, and falls back to week, month, 3months and year when the list is empty. The body draws an HStack with a ForEach over the choices. Each choice is a ButtonRenderer child, primary when chosen and ghost otherwise, with a local action, so the press stays in the view and sets chosen. The selected accessibility trait marks the active choice.

The onChange modifier watches the selected prop and copies it to chosen, so the kernel can change the selection by changing the props. That makes the view follow its data: a local State for immediate feedback, and the prop as the source of truth when it changes.

```mermaid
flowchart LR
A[props options] --> B[choices]
B --> C[button per choice]
D[selected prop] --> E[chosen state]
C --> E
```

## The renderer entry point
Lines: 40-47
DateRangeSelectorRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. Unlike the date range picker in the same folder, this view sends no event of its own. The ButtonRenderer children carry the local flag, so any host reaction must come from the pattern that composes it.

```mermaid
stateDiagram-v2
[*] --> Month
Month --> Week : press 1W
Month --> Year : press 1Y
Week --> Month : press 1M
```
