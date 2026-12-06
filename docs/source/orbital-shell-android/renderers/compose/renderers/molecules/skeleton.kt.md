## What this file is for
Lines: 1-45
This file defines SkeletonRenderer, which shows grey placeholder shapes while content loads. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The shapes imitate headers, tables, forms, cards, lists, grids, stats and detail pages.

The function reads the theme and density tokens and an optional spec node. Several values are shared: the placeholder color from the muted palette color, three spacing tokens for line, title and gap, and a framed Modifier with a border. Three composable lambdas, bar, pill and card, are the building blocks. Each has the type function from Modifier to Unit marked Composable, so a caller passes a modifier for size. bar is a clipped Box with the shimmer background, pill uses the large shape, and card combines pills and bars in a framed Column that looks like a small record.

```mermaid
flowchart LR
A[bar] --> D[card]
B[pill] --> D
C[framed] --> D
```

## The shape function
Lines: 46-134
shape is a local composable function taking a variant and a source element, which is read for rows, columns and fields counts with defaults that depend on the variant. A when over the variant draws each skeleton. header shows a title and subtitle on the left and two button bars on the right. table shows a shaded header row and several rows with repeat. form shows a title, labelled input pairs and two buttons. card calls the card lambda, list shows rows with a pill, two lines and a trailing pill, grid shows pairs of cards, stats shows framed number tiles, and detail shows a combined page. none draws nothing, and the default draws text lines, the last one shorter. All dimensions come from tokens, so the skeleton follows the theme.

```mermaid
flowchart LR
A[variant] --> B[header]
A --> C[table]
A --> D[form]
A --> E[list or grid]
A --> F[6 more shapes]
```

## Specs and stacks
Lines: 135-154
node is another local composable that accepts a spec. A string primitive names a variant. An object with a stack array draws the nested specs in a Column through recursion. Any other object uses its shape field, or itself, and reads the variant from it. The final if draws nothing when the spec is the string none. Otherwise a Box marked with almadarStatus, a status role for accessibility with a Loading label, draws the shape from the props or the spec. The renderer registry of the shell maps the skeleton pattern to this function, and other renderers call it when loading.
