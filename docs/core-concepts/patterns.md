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

Props can be bound: `content: @entity.count` redraws when the field changes, `entity: ?data` takes the rows a fetch delivered, and `(if …)` or `(str/concat …)` compute a prop from the entity. A button's `action: EVENT` sends that event to its own trait; `href: "/path"` makes it a link.

<a id="switching"></a>

## Switching what is shown

A trait shows different screens by rendering again in each transition. Here the tabs send events, and each event's transition renders the matching body:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/patterns)

`std-orb-docex-dashboard.lolo`

```clojure
app std-orb-docex-dashboard [
  version: "1.0.0",
  description: "std-orb-docex-dashboard — UI patterns: a render-ui tree of layout, display and action patterns, with tabs that switch what the main slot shows."
]
orbital DashboardOrbital {
  entity Board [runtime] {
    id : string!
    tab : "overview" | "team" = overview
  }

  trait Dashboard -> Board [client] {
    initial: overview

    state overview {
      INIT -> overview
        (render-ui main { type: stack, direction: vertical, gap: md, children: [
          { type: tabs, items: [{ id: "overview", label: "Overview", event: SHOW_OVERVIEW }, { id: "team", label: "Team", event: SHOW_TEAM }], activeTab: "overview" },
          { type: simple-grid, cols: 3, gap: md, children: [
            { type: stat-display, label: "Open orders", value: 18 },
            { type: stat-display, label: "Shipped today", value: 7 },
            { type: stat-display, label: "Late", value: 1 }
          ] },
          { type: alert, variant: warning, message: "One order is past its delivery date." }
        ] })
      SHOW_TEAM -> team
        (emit MOVED { event: "SHOW_TEAM" })
        (set @entity.tab team)
        (render-ui main { type: stack, direction: vertical, gap: md, children: [
          { type: tabs, items: [{ id: "overview", label: "Overview", event: SHOW_OVERVIEW }, { id: "team", label: "Team", event: SHOW_TEAM }], activeTab: "team" },
          { type: stack, direction: horizontal, gap: md, align: center, children: [
            { type: avatar, name: "Huda", size: md },
            { type: typography, content: "Huda · warehouse lead", variant: body }
          ] },
          { type: stack, direction: horizontal, gap: md, align: center, children: [
            { type: avatar, name: "Luka", size: md },
            { type: typography, content: "Luka · dispatch", variant: body }
          ] }
        ] })
    }

    state team {
      INIT -> overview
        (render-ui main { type: stack, direction: vertical, gap: md, children: [
          { type: tabs, items: [{ id: "overview", label: "Overview", event: SHOW_OVERVIEW }, { id: "team", label: "Team", event: SHOW_TEAM }], activeTab: "overview" },
          { type: simple-grid, cols: 3, gap: md, children: [
            { type: stat-display, label: "Open orders", value: 18 },
            { type: stat-display, label: "Shipped today", value: 7 },
            { type: stat-display, label: "Late", value: 1 }
          ] },
          { type: alert, variant: warning, message: "One order is past its delivery date." }
        ] })
      SHOW_OVERVIEW -> overview
        (emit MOVED { event: "SHOW_OVERVIEW" })
        (set @entity.tab overview)
        (render-ui main { type: stack, direction: vertical, gap: md, children: [
          { type: tabs, items: [{ id: "overview", label: "Overview", event: SHOW_OVERVIEW }, { id: "team", label: "Team", event: SHOW_TEAM }], activeTab: "overview" },
          { type: simple-grid, cols: 3, gap: md, children: [
            { type: stat-display, label: "Open orders", value: 18 },
            { type: stat-display, label: "Shipped today", value: 7 },
            { type: stat-display, label: "Late", value: 1 }
          ] },
          { type: alert, variant: warning, message: "One order is past its delivery date." }
        ] })
    }

    emits {
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }
  }

  page "/dashboard" -> Dashboard
}
```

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
