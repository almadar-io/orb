<!-- Generated from the Orb site docs (/docs/rasm/layout) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Layout and atoms

How a Rasm page is placed, painted and touched.

A Rasm page is a handful of layout atoms that place things, and content atoms that paint into the places they get. Everything between them is events, so you can read a page top to bottom and know exactly why each pixel is where it is.

<a id="surface"></a>

## The surface

Every Rasm page has one surface (`std-rasm-surface`), the area it draws in. It reports its size and breakpoint (`RASM_RESIZE`, `RASM_BREAKPOINT`), scrolls the page, and turns every touch, click and key into events (`RASM_POINTER`, `RASM_TEXT`, `RASM_KEYPRESS`) addressed by the id of what was hit. Atoms send it what to draw with `RASM_PAINT`.

<a id="placing"></a>

## Placing

Layout atoms place their children by id. `std-rasm-grid` lays out columns and rows, with its own shape per breakpoint. `std-rasm-stack` runs along one axis with fixed, filling or measured children. `std-rasm-pin` holds a child to a corner of the view, like the Orb in this site's corner. A layout emits `RASM_PLACE` with each child's rect. A child that measures itself answers `RASM_EXTENT`, and the layout places again.

<a id="painting"></a>

## Painting

An atom paints once it knows its rect and its looks: it emits `RASM_PAINT` with draw nodes (shapes, text runs, images, materials). The host decides nothing about a node. It draws what it was given.

<a id="example"></a>

## A small page

A title and a switch on a page that wears Clay Print. Each atom names the layout that places it and the theme that dresses it; the switch hears the pointer and emits `LIGHTS_FLIPPED` when it flips.

```clojure
app rasm-intro [
  version: "1.0.0",
  locales: [en],
  description: "rasm-intro: a title and a switch on a Rasm page in Clay Print.",
]

uses Shell from "std/behaviors/std-rasm-system-clay-print"
uses StackAtom from "std/behaviors/std-rasm-stack"
uses TextAtom from "std/behaviors/std-rasm-text"
uses ToggleAtom from "std/behaviors/std-rasm-toggle"

orbital Home = Shell.orbitals.RasmPage {
  config {
    sections: [{ id: "intro", size: "measure" }]
  }

  trait Intro = StackAtom.traits.RasmStack {
    config {
      id: "intro"
      axis: "vertical"
      gap: 16
      padding: 32
      children: [{ id: "title", size: "measure" }, { id: "lights", size: "fixed", main: 44 }]
    }
    listens {
      Theme.RASM_THEME -> RASM_THEME
      Page.RASM_PLACE -> RASM_PLACE
      Surface.RASM_MEASURED -> RASM_MEASURED
    }
  }

  trait Title = TextAtom.traits.RasmText {
    config {
      id: "title"
      text: "intro.title"
      intent: "title"
    }
    listens {
      Theme.RASM_THEME -> RASM_THEME
      Intro.RASM_PLACE -> RASM_PLACE
    }
  }

  trait Lights = ToggleAtom.traits.RasmToggle {
    config {
      id: "lights"
      label: "intro.lights"
      kind: "switch"
      changed: LIGHTS_FLIPPED
    }
    listens {
      Theme.RASM_THEME -> RASM_THEME
      Intro.RASM_PLACE -> RASM_PLACE
      Surface.RASM_POINTER -> RASM_POINTER
    }
  }

  listens {
    Intro.RASM_ORIGIN -> Surface.RASM_ORIGIN
    Intro.RASM_PLACE -> Surface.RASM_PLACE
    Intro.RASM_EXTENT -> Page.RASM_EXTENT
    Intro.RASM_PAINT -> Surface.RASM_PAINT
    Title.RASM_PAINT -> Surface.RASM_PAINT
    Lights.RASM_PAINT -> Surface.RASM_PAINT
  }

  pages { "/page": "/" -> Theme, Trend, Layers, Surface, Focus, Page, Cycle, Intro, Title, Lights }
}
```

<a id="input"></a>

## Touch, keys and focus

A pressable emits the event its `action` names when a press is released over it. `std-rasm-focus` moves keyboard focus in the order the page declares. Text fields (`std-rasm-textfield`) edit through `std-text-buffer`, so the caret, the selection and the input method belong to the program, on every host.

<a id="motion"></a>

## Motion

Entries come from `std-rasm-presence`, which plays the design system's entry keyframes (or its own, through its `motion` knob) when a group scrolls into view. Springs in a look animate a control between its states. A material runs WGSL on the GPU's own clock, so an animated shader costs no events.

---

← [Overview](../rasm/overview.md) · [Design systems](../rasm/design-systems.md) → · [Read this page on the site](https://orb.almadar.io/docs/rasm/layout)
