# Orb Tower Defense

![The tower defense board in space, turrets firing as a wave crosses the lane.](preview.gif)

Tap the deck beside the lane to build a turret. Your first turret calls the UFOs: fourteen of them, one after another, following the lane to your base. Turrets in range fire, the saucers lose health, and every UFO you stop pays you gold for the next turret. Let three through and the base falls.

The whole game is a `.lolo` program run by [Orb](https://orb.almadar.io), in your browser. There is no game engine underneath it.

Play it live at [orb.almadar.io/demos/tower-defense](https://orb.almadar.io/demos/tower-defense).

## What it shows about Orb

- **A state machine plays the game.** The rules live in one trait, [`td-tower-defense-depth-play`](lolo/game/strategy/atoms/td-tower-defense-depth-play.lolo). A build is an event, and its guard reads like the rule: enough gold, not on the lane, not on another turret.
- **Time is declared.** Three ticks drive the round: `spawn every 1200ms`, `march every 900ms` and `fire every 900ms`. Each one states when it runs, for example only after the first turret.
- **The art is code too.** The saucer and the turret are WGSL shaders written inside the organism ([`td-tower-defense`](lolo/game/strategy/organisms/td-tower-defense.lolo)) and drawn on the GPU by the Rasm board. **Terrain** swaps the whole art kit (space or clay grass) and leaves the rules untouched.
- **One kernel.** The same kernel that runs Orb's servers runs this game as WebAssembly in the tab.

## Run it

You need [Node 22](https://nodejs.org).

```bash
git clone https://github.com/almadar-io/orb.git
cd orb/demos/tower-defense
npm install
npm run build
npm run preview
```

`npm run build` compiles the program into a static site in `dist/`, and `npm run preview` serves it. Open the address it prints and go to `/tower-defense-board-3d`. The program runs entirely in the browser: there is no server, no account and no database.

To change it, edit the `.lolo` files and run:

```bash
npm run validate   # orb validate, 0 errors and 0 warnings
npm run dev        # orb serve: the program live, reloaded as you save
npm run build      # a fresh static build in dist/
```

## What's in this folder

- [`lolo/game/strategy/organisms/td-tower-defense.lolo`](lolo/game/strategy/organisms/td-tower-defense.lolo): the program.
- `lolo/`: the program and the behaviors it composes. They are copies of the Almadar behaviors, refreshed with `npm run sync` inside the Almadar monorepo (it runs the monorepo's `scripts/sync-public-repo.mjs` with the `orb.sync` list in `package.json`). Everything else comes from `@almadar/std`, Orb's public standard library.

## License

[FSL-1.1-ALv2](LICENSE).
