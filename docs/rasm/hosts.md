<!-- Generated from the Orb site docs (/docs/rasm/hosts) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Rasm on every host

The same atoms, drawn natively on the GPU everywhere.

The kernel decides what happens, Rasm decides what it looks like, and the host only paints. Every host receives the same draw nodes from the same atoms, so a page looks, springs and scrolls the same on a laptop and on a phone.

<a id="web"></a>

## Web

Rasm in the browser, on the GPU. The web shell draws through WebGPU, and a browser without WebGPU gets WebGL2. A Rasm site can be fully static: this site runs its program in the browser and is served as plain files.

<a id="ios"></a>

## iOS

Rasm, drawn natively on the GPU through Metal.

```bash
orb compile app.lolo --shell ios --renderer native-gpu
```

<a id="android"></a>

## Android

Rasm, drawn natively on the GPU through Vulkan.

```bash
orb compile app.lolo --shell android --renderer native-gpu
```

<a id="desktop"></a>

## Desktop

Rasm in a native window, drawn on the GPU by the same Rust renderer.

```bash
orb compile app.lolo --shell rust
```

<a id="semantics"></a>

## Semantics

Rasm atoms paint semantic nodes beside their drawing: a text field carries its value, caret and selection, a pressable its label. The web shell exposes them to screen readers.

---

← [Design systems](../rasm/design-systems.md) · [Read this page on the site](https://orb.almadar.io/docs/rasm/hosts)
