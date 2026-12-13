<!-- Generated from the Orb site docs (/docs/core-concepts/patterns) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# UI patterns

What render-ui can draw: a tree of registered patterns, bound to the entity.

`render-ui` draws a tree of patterns into a slot. Each node is an object whose `type` names a registered pattern, with the pattern's props beside it. The registry is closed: an unknown `type` or prop is a validation error, so the program and the screen cannot disagree.

```clojure
(render-ui main { type: stack, direction: vertical, gap: md, children: [
  { type: typography, content: "Orders", variant: h2 },
  { type: data-list, entity: ?data, fields: [{ name: "title", label: "Order", variant: h4 }] },
  { type: button, label: "New order", action: CREATE, variant: primary }
] })
```

<a id="families"></a>

## Families

| Family | Patterns |
|---|---|
| Layout | `stack`, `box`, `container`, `simple-grid`, `split`, `card`, `divider` |
| Text and media | `typography`, `markdown-content`, `code-block`, `image`, `icon`, `badge`, `avatar` |
| Data | `data-list`, `data-grid`, `table-view`, `card-grid`, `stat-display`, `chart` |
| Input | `button`, `input`, `form-section`, `search-input`, `tabs`, `menu` |
| Feedback | `alert`, `skeleton`, `empty-state`, `progress-bar` |
| Diagrams and canvases | `avl-state-machine`, `avl-transition-explainer`, `math-canvas`, `graph-canvas` |

<a id="bindings"></a>

## Bindings in the tree

<a id="switching"></a>

## Switching what is shown

A trait shows different screens by rendering again in each transition. Here the tabs send events, and each event's transition renders the matching body:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/patterns)

What happens when **SHOW_TEAM** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/patterns)

<a id="a11y"></a>

## Accessibility

Every pattern that needs a name must have one: a label, an `alt`, or an `aria-label`. An icon-only button without one is `ORB_A11Y_UNNAMED`. The ARIA attributes (`aria-label`, `aria-live`, `role`, `dir`, …) are written as props, exactly as spelled.

<a id="next"></a>

## Next

The [UI patterns tutorial](../tutorials/intermediate/ui-patterns.md) builds a screen step by step.

---

← [Composition](../core-concepts/composition.md) · [Standard library](../core-concepts/standard-library.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/patterns)
