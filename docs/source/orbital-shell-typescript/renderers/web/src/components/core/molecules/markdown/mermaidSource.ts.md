## What this file is for
Lines: 1-31
This module proposes repairs for mermaid diagram source that failed to parse. The header is careful about what it does not do: it never guesses what a diagram means. It offers rewrites and lets mermaid's own parser accept or reject each one. Source that already parses is never touched, so the worst case equals having no repair.

The rewrites describe flowchart grammar only, so they apply only when the first directive is graph or flowchart. The case that motivated the file is a label like Scripting Engine with parentheses, where mermaid reads the bracket as syntax and fails; quoting the label is the documented fix.

NODE_SHAPES is a readonly array of readonly pairs, a tuple type of two strings. It lists opener and closer pairs with the longest opener first, so a double bracket is matched before a single one. FLOWCHART_DIRECTIVE is a regular expression with a non capturing group and a word boundary.

## Small helpers
Lines: 33-60
isQuoted treats a trimmed label as already safe when it is empty or starts and ends with a double quote. quote wraps a label in quotes and replaces inner quotes with the entity form, since mermaid has no backslash escape. isIdentifierChar tests one character against a character class. declaredType returns the first line that is not blank and not a percent comment, and isFlowchart tests it with the directive pattern.

```mermaid
flowchart LR
A[declaredType] --> B[isFlowchart]
C[isQuoted] --> D[quote]
```

## Quoting nodes, edges and subgraphs
Lines: 62-131
quoteNodeLabels walks the text by index with a while loop. At each position it looks for a shape opener with find over NODE_SHAPES, and only counts it when the previous character is an identifier character, which separates a node label from edge label and subgraph forms. It finds the matching closer, skips the case where a newline comes first, and rewrites the label in quotes unless already quoted. The destructuring of the shape pair gives the open and close strings.

quoteEdgeLabels works line by line with a for loop with no condition, taking labels between pairs of pipe characters. quoteSubgraphTitles uses a regular expression with three capture groups and leaves lines with a bracket to the node rule. Both use map and join on the lines.

## The exported function
Lines: 133-154
mermaidRepairCandidates takes the code and returns a ReadonlyArray of strings. For a non flowchart it returns an empty array. Otherwise it builds three candidates in order of how much they change: nodes quoted, then edges as well, then subgraph titles as well. A Set holds the strings already seen, starting with the original, so duplicates and the original itself are dropped. The doc comment says every candidate must still be validated by mermaid, because this function only proposes.

## How the crate uses it
Lines: 154-154
MermaidDiagram imports this function and tries each candidate in order after the original source fails to render. This file has no other callers shown.
