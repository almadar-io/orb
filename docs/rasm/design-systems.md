<!-- Generated from the Orb site docs (/docs/rasm/design-systems) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Design systems

One .lolo file sets how a whole page looks and moves.

A Rasm page never hard-codes a colour, a font or a corner. It asks its design system, and the system answers for every atom at once. Swap the system and the whole page changes clothes; the program underneath stays the same.

<a id="what"></a>

## What a system holds

A design system is a `std-rasm-system-<name>` file. It composes `std-rasm-page` and sets its layers: `palette` (named colours), `fonts`, `looks` (a table keyed component/intent/state, such as `button/primary/idle` or `text/eyebrow/idle`), looks per breakpoint, `layout` (hero arrangement, columns, asymmetry, ornament), `motion` (springs, stagger and entry keyframes) and optional sounds.

<a id="looks"></a>

## Looks

An atom asks for a look by key and paints with whatever the system declares there. A look can carry a fill, a stroke, corners, a shadow, a font, a text colour, a spring and a WGSL material. Palette names such as `primary` or `muted` resolve through the system's palette, so a system that sets only its palette already restyles every component.

<a id="wear"></a>

## Wearing one

A page wears a system by composing its page orbital. This site does exactly this with Clay Print.

```clojure
uses Shell from "std/behaviors/std-rasm-system-clay-print"

orbital Home = Shell.orbitals.RasmPage {
  config {
    sections: [{ id: "hero", size: "measure" }, { id: "footer", size: "measure" }]
  }
}
```

<a id="catalog"></a>

## The 55 systems

The standard library ships 55 design systems, among them Clay Print, Swiss Poster, Blueprint, Arabesque, Girih, Gazette Feature, Green Phosphor, Keynote Bento, Wabi Garden and Taif. Each is a readable `.lolo` file. Ask `orb` about one:

```bash
orb behaviors describe std/behaviors/std-rasm-system-clay-print
```

---

← [Layout and atoms](../rasm/layout.md) · [Rasm on every host](../rasm/hosts.md) → · [Read this page on the site](https://orb.almadar.io/docs/rasm/design-systems)
