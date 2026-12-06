## What this file is for
Lines: 1-35
This file renders the markdown-content pattern for the Dioxus renderer: it parses Markdown text and draws it as native elements. It uses the pulldown_cmark crate, a pull parser that turns Markdown into a stream of events. MarkdownContentRenderer is a unit struct with an associated constant NAME.

PROSE_VARS is a const array of seventeen pairs of a name and a value, mostly CSS custom properties that set the colors of a prose style. The length is part of the array type.

## The tree types
Lines: 37-77
Kind is an enum with one variant for each kind of element: headings with a level, paragraphs, quotes, lists with an optional start number, items, code blocks with an optional language, strong, emphasis, deletion, links and images with two strings, tables with alignments, table parts and a transparent kind. Node is another enum for the tree: text, inline code, breaks, a rule, a task marker and an element, which holds a Kind and a Vec of child nodes. Because Node contains a Vec of Node, the type is recursive, and the Vec gives it a known size.

Both derive Debug, Clone and PartialEq, which lets the tests compare whole trees. heading_number maps the parser's level enum to a number with a match that lists all six levels.

```mermaid
classDiagram
class Node
class Kind
Node --> Kind : Elem
Node --> Node : children
```

## Building the tree from events
Lines: 79-143
start_kind maps a parser tag to a Kind with a match. Fenced code blocks take the first word of their info string as the language, with then to make an Option. Any tag not listed becomes Transparent through the final arm.

markdown_tree turns events into a tree with a stack of frames. Each frame holds an optional Kind and the children found so far. A Start event pushes a frame, an End event pops one and adds a finished Node::Elem to the frame below it, and leaf events add a node to the top frame with push_node. Options for tables, strikethrough and task lists are combined with the bitwise or operator on flag constants. A stack replaces recursion, and the code never reads past the first frame.

```mermaid
stateDiagram-v2
[*] --> Reading
Reading --> Reading : Start pushes a frame
Reading --> Reading : End pops a frame
Reading --> [*] : no events left
```

## Drawing the nodes
Lines: 145-297
Two style strings give inline and block code their look. plain_text gathers the text of nodes, and is recursive for elements. nodes draws a list of nodes with a for loop in rsx. cell_style maps a column alignment to a style string. cells draws table header or body cells with the alignment of their column, and table draws the head and the body rows.

node is the main match. Each Node variant maps to an element: text, code, br, hr, a disabled checkbox for a task. For an element it matches on the Kind, so headings become h1 to h6, quotes become blockquote, ordered lists carry a start attribute only when it is not one, code blocks keep a language class and strip a final newline, links open in a new tab when they start with http, and images read their alt text from their children. The match has no wildcard arm for Kind, so adding a variant forces an update here.

## The render method and use
Lines: 299-330
render reads the content and the text direction. It joins the prose variables into a style string, adds the direction, parses the content into a tree and draws it inside a div with shared root attributes. The view and the registry are not used, so they are named with an underscore.

The registry module registers this renderer under markdown-content. Documentation and chat patterns use it to show formatted text.

## Tests
Lines: 332-390
Three tests cover the parser. One checks that nested lists keep their structure, with an expected tree built by hand using small helpers elem and text. One checks a GitHub-style table with alignments, strikethrough and a task item. One checks that a fenced block keeps its language and that raw HTML stays text, not an element.
