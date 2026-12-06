## What this file is for
Lines: 1-23
This module highlights annotated passages in rendered markdown. It works on a hast tree, the syntax tree format used by the rehype ecosystem, and wraps the first occurrence of each annotation's text in a mark element.

AnnotationKind is a union of question and note. ContentAnnotation has an id echoed in click events, the exact text to find, and a kind that picks the highlight color. HastProperties is a Record alias for attribute values. HastNode is a recursive interface: its optional children are HastNode arrays, which is how a tree type is written. OPAQUE_TAGS is a Set of code, pre and mark, tags the search must not enter.

## Splitting a text node
Lines: 24-50
splitFirstMatch walks a node's children and returns a boolean telling whether it found a match. For each text child it uses indexOf. When found, it builds a replacement list: the text before, a mark element with data attributes for id and kind, and the text after, skipping empty pieces. It then calls children.splice(i, 1, ...replacement), which swaps one child for several in place, so the function mutates the tree it was given.

Element children with opaque tags are skipped with continue; other elements are searched by a recursive call. Returning true as soon as one match is made enforces the first occurrence rule. A passage that spans two text nodes will not match, since each text node is searched alone.

```mermaid
flowchart LR
A[text node] --> B[indexOf]
B --> C[before text]
B --> D[mark element]
B --> E[after text]
```

## The rehype plugin
Lines: 51-64
rehypeAnnotate takes a readonly array of annotations and returns a function that returns a transformer taking the tree. This curried shape is the rehype plugin form: the outer call configures, the inner one is the plugin, and the innermost transforms. The loop applies annotations in array order and ignores those with empty text.

A markdown renderer component, defined elsewhere in the renderer, passes this plugin to its pipeline.
