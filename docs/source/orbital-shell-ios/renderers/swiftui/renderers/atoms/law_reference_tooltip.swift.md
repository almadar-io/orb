## What this file is for
Lines: 1-11
This file renders the law-reference-tooltip pattern: some content that, when tapped, shows a callout with a law's name, article, clause and link. It is in the atoms tier of the iOS SwiftUI renderers. LawReferenceTooltipAtomView holds props and onEvent, reads the theme and keeps a State flag called open.

## The body
Lines: 12-31
The body reads the reference dictionary, defaulting to an empty one with the double question mark. The heading joins the law and article strings: an array of optionals is run through compactMap, which drops the nils, and joined with a space. It also reads the law name, clause and link, and decides whether the callout sits above or below from the position prop, default top.

A VStack shows the callout above when open and positioned above, then a plain Button that toggles open and holds the children, then the callout below when open and not above. The button has an accessibility hint with the heading. The animation uses the theme's hover motion and follows changes of open.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : tap
Open --> Closed : tap
```

## The callout
Lines: 33-50
The private callout function is marked ViewBuilder. It shows the heading in bold warning color, the name in medium weight, the clause in a small font, and a Link if the link string converts to a URL and is not empty. The if let with a second condition after the comma does both checks at once.

The callout is drawn inverted: the text uses the theme's background color on a background of the foreground color, with padding, a container clip and the popover elevation. The children are combined for accessibility.

## The renderer
Lines: 53-60
LawReferenceTooltipRenderer wraps the view in AnyView and CorePatternRegistry registers it under law-reference-tooltip.

```mermaid
flowchart LR
A[LawReferenceTooltipAtomView] --> B[children button]
A --> C[callout]
C --> D[Link]
```
