## What this file is for
Lines: 1-6
This file exports a single constant, INLINE_TEXT_ATTR, whose value is the string data-inline-text. A component puts that attribute on the element that shows one of its text props, and the attribute value is the prop name. An editor can then find the element, let the user edit the text in place, and write it back to exactly that prop.

The constant is declared with const, so its type is the string literal itself rather than the wider string, which lets code that uses it as an attribute name stay precise. Putting the name in one place means components and the editor cannot drift apart. The core index re-exports it, and the components and editor that use it are defined elsewhere.

```mermaid
flowchart LR
A[INLINE_TEXT_ATTR] --> B[Component element]
B --> C[Editor]
```
