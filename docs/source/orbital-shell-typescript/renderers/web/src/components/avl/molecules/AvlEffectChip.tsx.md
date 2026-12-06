## What this file is for
Lines: 1-25

This file defines AvlEffectChip, a small round glyph for one effect that explains itself on hover or focus: it shows the operator name, a plain language category and the description from the std registry. It lives in the avl molecules folder of the web renderer and wraps the AvlEffect atom in the AvlExplain tooltip helper from the same folder.

The imports are React, getStdOperatorMeta from the std registry, Box and useTranslate from the renderer core, the AvlEffect atom, AvlExplain, the effectCategoryOf helper from the avl theme and the AvlNote type from avl-annotations. The last one is a type only import. AvlEffectChipProps has effectType, an optional size with a documented default of 16, an optional author note and an optional code string that is shown under the explanation.

## A hook that builds the lines
Lines: 26-33

useEffectLines is an exported function whose name starts with use, which marks it as a React hook: a function that may call other hooks and must follow the rules of hooks, such as being called in the same order on every render. It calls useTranslate, finds the category with effectCategoryOf, and reads the description with optional chaining on getStdOperatorMeta, which returns undefined when the operator is unknown.

The result is an array built with spread: the effect name, then a translated category line only if a category exists, then the description only if one exists. Spreading an empty array adds nothing, which is a compact way to include items conditionally.

```mermaid
flowchart LR
A[effectType] --> B[useEffectLines]
B --> C[AvlExplain]
C --> D[AvlEffect glyph]
```

## The component
Lines: 34-49

AvlEffectChip is a React.FC with size defaulting to 16. It gets the lines from the hook, computes half the size, and returns AvlExplain with the lines, the note and the code. The child is a Box rendered as a span with role img, a tab index of zero so the keyboard can focus it, an aria label of the effect type, a test id and focus ring classes. Inside, an svg of the given size holds the AvlEffect atom centered at half and half, with a radius derived from half, and a background switch on. The svg is marked aria-hidden so screen readers use the label of the span instead.

## How the crate uses it
Lines: 48-48

The last line sets displayName. The file exports the props type, the hook and the component, so other files can reuse the same explanation lines. Which files do so is defined elsewhere.
