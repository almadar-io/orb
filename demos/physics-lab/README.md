# Orb Physics Lab 3D

![Three planets orbiting a star in tilted planes, the view turning.](preview.gif)

Five physics simulations you can turn in your hand. Three bodies orbit a star in planes tilted 0°, 45° and 90°. A projectile flies at the elevation and heading you set. Two sources ripple a water surface and their waves add up. A point charge's electric field stands in space. A small planetary system turns around its sun. Drag any scene to turn it, press **Play**, step it, change the speed, and switch simulations from the tabs at the top.

The lab is a `.lolo` program run by [Orb](https://orb.almadar.io) in your browser, and every scene is drawn in 3D on the GPU by Rasm, Orb's drawing layer.

Try it live at [orb.almadar.io/physics-orbit-3d](https://orb.almadar.io/physics-orbit-3d).

## What it shows about Orb

- **Each simulation is a small machine.** Play, Reset and the speed buttons are events. The state machine owns the clock: a tick moves the bodies, and the same tick always gives the same step.
- **The physics is the program.** Each simulation's atom (for example [`physics-orbit-sim`](lolo/learning/atoms/physics-orbit-sim.lolo)) computes its motion in `.lolo` and hands the 3D scene its bodies, trails and labels. There is no physics engine and no 3D library.
- **Composition, with nothing hidden.** Each simulation is a whole page you can run on its own. The lab ([`physics-lab-3d`](lolo/learning/organisms/physics-lab-3d.lolo)) mounts the five pages and turns on their tab row line by line. Without those lines the row stays hidden, because in Orb nothing appears unless a line says so.

## Run it

You need [Node 22](https://nodejs.org) and a browser with WebGPU (recent Chrome, Edge or Safari).

```bash
git clone https://github.com/almadar-io/orb.git
cd orb/demos/physics-lab
npm install
npm run build
npm run preview
```

`npm run build` compiles the program into a static site in `dist/`, and `npm run preview` serves it. Open the address it prints; it opens on the orbit. The program runs entirely in the browser: there is no server, no account and no database.

To change it, edit the `.lolo` files and run:

```bash
npm run validate   # orb validate, 0 errors and 0 warnings
npm run dev        # orb serve: the program live, reloaded as you save
npm run build      # a fresh static build in dist/
```

## What's in this folder

- [`lolo/learning/organisms/physics-lab-3d.lolo`](lolo/learning/organisms/physics-lab-3d.lolo): the lab.
- `lolo/learning/organisms/`: the five simulation pages. `lolo/learning/atoms/`: the five simulations.
- These are copies of the Almadar behaviors, refreshed with `npm run sync` inside the Almadar monorepo (it runs the monorepo's `scripts/sync-public-repo.mjs` with the `orb.sync` list in `package.json`). Everything else comes from `@almadar/std`, Orb's public standard library.

## License

[FSL-1.1-ALv2](LICENSE).
