## What this file is for
Lines: 1-21
This file draws the breadcrumb trail of a documentation page on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. It is a simpler sibling of the general breadcrumb molecule in the same folder, with no collapsing. DocBreadcrumbMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads the items array and draws them in AtomFlowLayout, a wrapping layout helper defined elsewhere, using ForEach over the indices. Each entry is drawn by the crumb method, which learns whether it is the last. The container fills the width, groups its children for accessibility and uses the aria-label prop, which defaults to Breadcrumb.

```mermaid
flowchart LR
A[props items] --> B[flow layout]
B --> C[crumb per item]
```

## One crumb
Lines: 23-37
The crumb method is a ViewBuilder. It reads the label and decides whether the crumb is linked: it is linked when it is not the last item and has at least one of href, event or action. The expression negates a conjunction of three emptiness checks. Inside an HStack, every crumb after the first starts with a chevron icon. A linked crumb is a ButtonRenderer with link props made by AtomKit.linkProps, which combines the owner props with the item's own navigation data. Other crumbs are plain captions, primary and medium weight for the last one, and muted otherwise, and the last one gets the header accessibility trait.

```mermaid
stateDiagram-v2
[*] --> Plain
Plain --> Linked : has href or event or action
Plain --> Current : last item
```

## The renderer entry point
Lines: 39-46
DocBreadcrumbRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
