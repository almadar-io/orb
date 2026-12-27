<!-- Generated from the Orb site docs (/docs/tutorials/intermediate/ui-patterns) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Composing a screen from patterns

Build a small dashboard from layout, data and feedback patterns, with tabs that switch the body.

A screen in Orb is a tree of patterns. This tutorial builds a dashboard with stat tiles, an alert and a team tab, and shows how a trait switches between bodies.

<a id="layout"></a>

## 1. Layout first

`stack` arranges children in a row or a column; `simple-grid` places them in equal columns:

```clojure
{ type: simple-grid, cols: 3, gap: md, children: [
  { type: stat-display, label: "Open orders", value: 18 },
  { type: stat-display, label: "Shipped today", value: 7 },
  { type: stat-display, label: "Late", value: 1 }
] }
```

<a id="feedback"></a>

## 2. Feedback

`alert` shows a message with a tone (`info`, `success`, `warning`, `error`). Tones come from the theme, so the same program looks right in every theme.

```clojure
{ type: alert, variant: warning, message: "One order is past its delivery date." }
```

<a id="tabs"></a>

## 3. Tabs that send events

Tabs are buttons in disguise: each item names the event it sends. Each event has a transition, and each transition renders its own body. The `activeTab` prop marks the current one.

```clojure
{ type: tabs, activeTab: "overview", items: [
  { id: "overview", label: "Overview", event: SHOW_OVERVIEW },
  { id: "team", label: "Team", event: SHOW_TEAM }
] }
```

<a id="finished"></a>

## 4. The finished dashboard

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/intermediate/ui-patterns)

The same trait as a state machine: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. Hover a symbol to see what it does. [How to read AVL](../../reference/avl.md)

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

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/intermediate/ui-patterns)

<a id="next"></a>

## Next

[Guards](../../tutorials/intermediate/guards.md) make transitions conditional.

---

← [A task manager](../../tutorials/beginner/task-manager.md) · [Guards](../../tutorials/intermediate/guards.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/intermediate/ui-patterns)
