## What this file is for
Lines: 1-26
This file defines SocialProofRenderer, a block that shows trust signals: customer quotes, badges or partner logos. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The OptIn annotation covers FlowRow, and LocalConfiguration is imported to read the screen width.

The function reads the items, a variant defaulting to logos, and the default icon size from LocalAlmadarIconography, a CompositionLocal. A Box with an accessibility label wraps the three variants, chosen by an if chain that compares the variant string.

```mermaid
flowchart LR
A[variant] --> B[quotes]
A --> C[badges]
A --> D[logos]
```

## Quotes
Lines: 27-44
For the quotes variant, wide is true when the screen width reaches the small breakpoint. The column count is 1 on narrow screens and otherwise 3, 2 or 1 depending on the number of items, written as a chain of if expressions. A Column of Rows shows the quotes, using chunked to split the items into rows. Each quote is an AlmadarPanel with the quote text wrapped in curly quotation marks and the person's name in a caption. Panels weigh 1 so they share the width, and fillMaxHeight makes cards in a row equally tall.

## Padding, badges and logos
Lines: 45-70
After each row, repeat adds Spacer elements for missing items so the last row's cards keep the same width. The badges variant is a centered FlowRow of AlmadarBadge elements, one per name. The default logos variant is a FlowRow of Columns. Each has a reduced alpha through almadarAlpha, an optional logo drawn by ImageRenderer at three times the icon size, and the name in a muted caption. The faded look keeps logos from competing with other content.

```mermaid
flowchart LR
A[items] --> B[chunked rows]
B --> C[AlmadarPanel]
B --> D[Spacer padding]
```

The renderer registry of the shell maps the social proof pattern to this function.
