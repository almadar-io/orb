## What this file is for
Lines: 1-7
This file holds shared class name strings for the doc navigation components: DocSidebar, DocTOC and DocPagination. They are built on ghost Buttons, whose hover is a solid primary fill. A navigation row should instead hover to the muted surface and mark the current item with the accent, which is what these strings do. Labels inherit the row color.

## The class constants
Lines: 8-21
Each export is a const string of utility classes, in the style of Tailwind. DOC_NAV_ROW_HOVER is the hover for a row that is not current. DOC_NAV_ROW_ACTIVE is the accent tint and text for the current item, and keeps its look on hover. DOC_NAV_ROW_IDLE is the resting color. DOC_NAV_RULE_HOVER is for a rule-marked row such as the table of contents: no fill, only text and the rule move. DOC_NAV_CARD_HOVER is for a link card, which keeps its surface and gets an accent border.

Because they are plain string constants, one change updates every navigation molecule, and the compiler checks the imported names. The strings must be written out in full so that the class scanner of the style tool can find them.

```mermaid
flowchart LR
A[Row hover] --> D[DocSidebar]
B[Row active] --> D
C[Rule hover] --> E[DocTOC]
F[Card hover] --> G[DocPagination]
```

## How the crate uses it
Lines: 21-21
The three doc navigation molecules, defined elsewhere in the renderer, import these constants and join them into their class lists.
