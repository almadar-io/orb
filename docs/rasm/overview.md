<!-- Generated from the Orb site docs (/docs/rasm/overview) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Rasm

How Orb draws: one set of atoms, painted on the GPU, on every host.

Rasm is Orb's own way to draw. A Rasm page is not HTML and borrows no platform widgets: its text, buttons, fields, charts, diagrams, games and shaders are Rasm atoms, ordinary `.lolo` behaviors in the standard library, and the host paints what they emit straight to the GPU. The [Orb home page](https://orb.almadar.io/) is one Rasm page, and so is every live demo on it.

<a id="why"></a>

## Why Orb draws for itself

One kernel runs a program, so it means the same thing on every host. Rasm makes it look and respond the same way too. The web, iOS, Android and the desktop paint the same draw commands, so a layout, a spring or a caret is decided once, in `.lolo`, not rebuilt for each platform. Nothing about a page's look hides in a host: every placement, look and motion is a `.lolo` line you can read.

<a id="atoms"></a>

## Atoms, not widgets

Every Rasm atom is a small machine. A text atom hears where it was placed and paints its words. A pressable hears the pointer and emits the event you named. A grid places its children and reports how tall it grew. They talk through events like any other trait (`RASM_PLACE`, `RASM_PAINT`, `RASM_POINTER`, `RASM_THEME`), so building a page is wiring `listens`, the same skill as the rest of Orb.

The standard library has 82 Rasm atoms: layout (surface, grid, stack, pin), text and text fields, tables, charts, chat, wizards, games and WGSL materials. See the [atoms reference](../reference/behaviors/ui-rasm.md).

<a id="systems"></a>

## Design systems

A Rasm page wears a design system: one `.lolo` file that sets the palette, the fonts, the look of every component, the layout rhythm and the motion. The standard library ships 55 of them, from Clay Print (this site) to Swiss Poster, Blueprint and Arabesque. See [design systems](../rasm/design-systems.md).

<a id="hosts"></a>

## On every host

The web draws Rasm with WebGPU in the browser. iOS and Android draw it natively on the device's GPU, through Metal and Vulkan. The desktop draws it with the same Rust renderer. See [Rasm on every host](../rasm/hosts.md).

---

← [Localization](../core-concepts/localization.md) · [Layout and atoms](../rasm/layout.md) → · [Read this page on the site](https://orb.almadar.io/docs/rasm/overview)
