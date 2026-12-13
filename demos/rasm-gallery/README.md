# Orb Rasm Gallery

![The Rasm gallery, its controls pressed and the page scrolling.](preview.gif)

Every Rasm atom on one canvas. Controls (buttons, a switch, a range, text fields, a choice), layout (stacks and a grid), containers (an overlay and a scroll), motion (a staggered entry, a tween, swipes and flings, drag and drop), life (sparks, a mirrored card drawn through a render target) and every variant of each. One menu switches the look preset for all of them at once.

Rasm is Orb's drawing layer, and the gallery is a `.lolo` program run by [Orb](https://orb.almadar.io) in your browser.

Play it live at [orb.almadar.io/demos/rasm-gallery](https://orb.almadar.io/demos/rasm-gallery).

## What it shows about Orb

- **A UI kit as programs.** Each control is a small std behavior with its own state machine. [`gallery-rasm`](lolo/gallery/organisms/gallery-rasm.lolo) composes the standard library's `std-rasm-gallery`, and you can read its source in `node_modules/@almadar/std` after install.
- **Looks are data.** A preset is a table of looks every atom reads. Switch it and every control repaints, with no per-control theming.
- **Nothing is HTML.** Text, focus, hit areas and accessibility come from the same drawn tree.

## Run it

You need [Node 22](https://nodejs.org).

```bash
git clone https://github.com/almadar-io/orb.git
cd orb/demos/rasm-gallery
npm install
npm run build
npm run preview
```

`npm run build` compiles the program into a static site in `dist/`, and `npm run preview` serves it. Open the address it prints. The program runs entirely in the browser: there is no server, no account and no database.

To change it, edit the `.lolo` files and run:

```bash
npm run validate   # orb validate, 0 errors and 0 warnings
npm run dev        # orb serve: the program live, reloaded as you save
npm run build      # a fresh static build in dist/
```

## What's in this folder

- [`lolo/gallery/organisms/gallery-rasm.lolo`](lolo/gallery/organisms/gallery-rasm.lolo): the program.
- `lolo/`: the program. The atoms it composes come from `@almadar/std`. Everything else comes from `@almadar/std`, Orb's public standard library.

## License

[FSL-1.1-ALv2](LICENSE).
