# Orb Landing: Fieldnote

![The Fieldnote landing scrolling from its headline to the waitlist card.](preview.gif)

"Beat the blank page!" is a launch-campaign landing for Fieldnote, a made-up notes app. Its oversized headline types itself in letter by letter on a 22 degree diagonal, the three reasons to join early type in as you scroll, the numbers count up, and a sign-up card closes the page. It's set in the Agitprop design system, after El Lissitzky's posters.

The page is a `.lolo` program run by [Orb](https://orb.almadar.io), drawn by Rasm on a canvas.

Play it live at [orb.almadar.io/demos/landing](https://orb.almadar.io/demos/landing).

## What it shows about Orb

- **Every pixel is drawn by the program.** There is no HTML layout and no CSS: Rasm, Orb's drawing layer, places and paints every glyph, slab and button from [`fieldnote-landing`](lolo/marketing/organisms/fieldnote-landing.lolo).
- **A design system is a behavior.** The Agitprop look (type, diagonal, wedge buttons, hard shadows) comes from one composed std design system. Point the page at another and it changes its whole voice.
- **Motion is declared.** The typing headline, the scroll-out and the count-ups are entries and tweens the page states, not scripts.

## Run it

You need [Node 22](https://nodejs.org).

```bash
git clone https://github.com/almadar-io/orb.git
cd orb/demos/landing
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

- [`lolo/marketing/organisms/fieldnote-landing.lolo`](lolo/marketing/organisms/fieldnote-landing.lolo): the program.
- `lolo/`: the program and the behaviors it composes. They are copies of the Almadar behaviors, refreshed with `npm run sync` inside the Almadar monorepo (it runs the monorepo's `scripts/sync-public-repo.mjs` with the `orb.sync` list in `package.json`). Everything else comes from `@almadar/std`, Orb's public standard library.

## License

[FSL-1.1-ALv2](LICENSE).
