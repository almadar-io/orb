<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="static/img/orb-icon-dark.svg">
  <img src="static/img/orb-icon-transparent.svg" width="96" alt="Orb">
</picture>

# Orb

### A programming language of composable state machines.

[Documentation](docs/README.md) · [Quickstart](docs/getting-started/quickstart.md) · [Standard library](docs/core-concepts/standard-library.md) · [CLI](docs/downloads/cli.md) · [Contributing](docs/community/contributing.md)

[![npm](https://img.shields.io/npm/v/@almadar/orb?label=%40almadar%2Forb)](https://www.npmjs.com/package/@almadar/orb)

</div>

Orb is a language for software that has to follow rules. An Orb program says what a piece of software holds, the states it can be in, the events that move it between them and what it shows at each step. You write it in `.lolo`, a small Lisp-flavoured notation. The compiler checks every path through it, then runs it directly or builds a full application from it, for the web, the desktop, iOS and Android.

```clojure
app checkout [
  version: "1.0.0",
  description: "An order that cannot ship before it is paid."
]
orbital Orders {
  entity Order [runtime] {
    id : string!
    total : number
  }

  trait Checkout -> Order [client] {
    initial: pending

    state pending {
      INIT -> pending
        (render-ui main { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } })
      PAY -> paid when (> ?amount 0)
        (set @entity.total ?amount)
        (render-ui main { type: button, label: "Ship", action: SHIP })
    }

    state paid {
      INIT -> pending
        (render-ui main { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } })
      SHIP -> shipped
        (render-ui main { type: button, label: "New order", action: NEW_ORDER })
    }

    state shipped {
      INIT -> pending
        (render-ui main { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } })
      NEW_ORDER -> pending
        (render-ui main { type: button, label: "Pay 40", action: PAY, actionPayload: { amount: 40 } })
    }

    emits {
      PAY { amount : number! }
    }
  }

  page "/checkout" -> Checkout
}
```

There is no `SHIP` out of `pending`, so an unpaid order cannot ship. Nobody had to remember to test that: it is the shape of the program, and the state diagram is drawn from the same source.

## Why Orb?

- **Correct by construction.** Every interaction runs one loop: event, guard, transition, effects, screen, next event. The compiler checks every edge of it. A button that sends an event no state handles, a state nothing reaches or an event nobody hears is an error with a code, a source position and a fix.
- **Composed, not written.** Most of a program is imported. The standard library holds over a thousand behaviors (lists, forms, wizards, dashboards, chat, games, learning instruments), each one already validated. You bind one to your data and set its knobs; its state machine stays the library's.
- **One program, every host.** One kernel gives a program the same meaning everywhere it runs: in the browser, on a server, on the desktop, on iOS and on Android. Orb draws its own interface on the GPU, so it looks and responds the same on each of them too.

## Install

macOS and Linux:

```sh
curl -fsSL https://orb.almadar.io/install.sh | sh
```

Any platform, including Windows, with npm:

```sh
npm install -g @almadar/orb
```

Or run it without installing anything:

```sh
npx -y @almadar/orb serve checkout.lolo
```

`orb` is one native binary with no runtime dependencies. The installer also puts the standard library in `~/.orb`, so `uses … from "std/behaviors/…"` works straight away. Check the install with `orb --version`. More options are in [Installation](docs/getting-started/installation.md).

## Your first program

Save the checkout above as `checkout.lolo`, then:

```sh
orb validate checkout.lolo        # 0 errors and 0 warnings is the bar
orb verify checkout.lolo          # play every transition and check it does what it declares
orb serve checkout.lolo --open    # run it in the browser
orb compile checkout.lolo -o out  # write a full application you can deploy
```

Now delete the `SHIP -> shipped` transition and validate again:

```console
$ orb validate checkout.lolo
❌ [ORB_T_STATE_UNREACHABLE] State 'shipped' is unreachable from the initial state 'pending' via any transition path @ 11:3
   💡 Add a transition that reaches this state, or remove the dead state
❌ [ORB_X_RENDER_UI_EVENT_LITERAL_STALE] Prop 'action' on 'button' references event 'SHIP' but the trait's event set has no such key @ 19:10
   💡 Either add 'SHIP' to the trait's emits / listens / transition events, or rewrite the literal to match an existing event key
Error: Schema validation failed with 3 error(s)
```

The [Quickstart](docs/getting-started/quickstart.md) walks through the same steps with a counter, and the [tutorials](docs/tutorials/beginner/complete-orbital.md) go on to a task manager and a full app.

## A tour of the language

### Programs are orbitals

An orbital is an entity (the data), traits (state machines bound to that data) and pages (the routes that show them). Read more in [Introduction](docs/getting-started/introduction.md), [Traits](docs/core-concepts/traits.md) and [The closed circuit](docs/core-concepts/closed-circuit.md).

### Data says where it lives and who may touch it

```clojure
entity Session [persistent: sessions] {
  @read (or ["=", @user.role, "manager"] ["=", (object/get @entity trainerId), @user.id])
  @update ["=", (object/get @entity trainerId), @user.id]
  @delete none "sessions are archived, never deleted"
  trainerId : Person
  title : string!
}
```

The tag in brackets says where rows are kept: in memory, on the server, or in the viewer's browser with no server at all. Access policies sit on the entity and are enforced once, at the data layer, for every trait that uses it. See [Entities](docs/core-concepts/entities.md).

### Import a behavior instead of writing one

```clojure
uses Browse from "std/behaviors/std-browse"

trait BookShelf = Browse.traits.BrowseItemBrowse -> Book {
  config {
    browseLook: feed
    fields: [{ name: "name", label: "Title", variant: h3 }]
  }
}
```

`BookShelf` is the library's browse machine, rebound to your `Book` data. The call site may change its data, names, events and knobs, never its states and transitions. See [Composition](docs/core-concepts/composition.md) and the [behaviors reference](docs/reference/behaviors.md).

### One program in several languages

```clojure
app greeting [
  version: "1.0.0",
  description: "A greeting in three languages.",
  locales: [en, ar, sl]
]
```

Copy comes from one catalog per language, rows can be seeded per language, and right-to-left layouts mirror on their own. The keywords themselves can be written in English, Arabic or Slovenian, and all three compile to the same program ([lolo-ar](https://github.com/almadar-io/lolo-ar), [lolo-sl](https://github.com/almadar-io/lolo-sl)). See [Localization](docs/core-concepts/localization.md).

### Orb draws for itself

Rasm is Orb's own way to draw. Text, buttons, fields, charts, diagrams, games and shaders are ordinary `.lolo` behaviors in the standard library, and the host paints what they emit straight to the GPU: WebGPU in the browser, Metal on iOS, Vulkan on Android, the same Rust renderer on the desktop. A page wears one of 55 design systems, each a single `.lolo` file. See [Rasm](docs/rasm/overview.md).

### Agents speak the language

Orb has a closed vocabulary: 616 operators, 262 UI patterns and 471 validation codes, all listed by `orb reference` and `orb signatures`. A model picks from that vocabulary instead of inventing an API, and every mistake comes back as a code with a fix. Orb ships a Model Context Protocol server, so any MCP-capable agent can write and check programs:

```sh
npx -y @almadar/orb mcp install --client <your client>
```

```text
Build me a chat app in Orb. Read `reference`, find behaviors with `behaviors` and `describe_behavior`,
compose them, run `validate` until it reports 0 errors and 0 warnings, then run it with `orb serve`.
```

Inside an application, an assistant is a behavior too. It acts as the signed-in user, through the same transitions, guards and access rules as a person clicking. See [AI generation](docs/tutorials/advanced/ai-generation.md).

## How Orb is built

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="static/img/readme/architecture/orb-dark.svg">
  <img src="static/img/readme/architecture/orb-light.svg" width="100%" alt="The Almadar architecture: apps on behaviors, behaviors on the orb tooling, tooling on the hosts, hosts on one kernel">
</picture>

You write `.lolo`. It lowers, with nothing lost, to `.orb`: a JSON program that is the language's real form. One kernel reads `.orb` and gives it its meaning: the evaluator and its operators, event dispatch, the journal and the data seam. Every host embeds that same kernel, native or compiled to WebAssembly, so a program cannot mean one thing in the browser and another on a phone.

| Layer | Repository | What it does |
|---|---|---|
| Kernel | [orbital-core](https://github.com/almadar-io/orbital-core) | The IR, the evaluator and operators, dispatch, access policies, host ports |
| Drawing | [orbital-canvas](https://github.com/almadar-io/orbital-canvas) | The 2D and 3D draw primitives Rasm paints with |
| Language | [orbital-lolo](https://github.com/almadar-io/orbital-lolo) | Parses `.lolo` and lowers it to `.orb`, with author-time errors |
| Compiler | [orbital-compiler](https://github.com/almadar-io/orbital-compiler) | Validates the program and generates applications |
| Hosts | [TypeScript](https://github.com/almadar-io/orbital-shell-typescript) · [Rust](https://github.com/almadar-io/orbital-shell-rust) · [iOS](https://github.com/almadar-io/orbital-shell-ios) · [Android](https://github.com/almadar-io/orbital-shell-android) | Embed the kernel, answer its requests with real I/O, paint |
| CLI | [orbital-cli](https://github.com/almadar-io/orbital-cli) | The `orb` binary |
| Standard library | [almadar-std](https://github.com/almadar-io/almadar-std) | Over a thousand behaviors, written in `.lolo` |

Orb is built in Orb wherever it can be. Rust holds only what a language needs underneath it: the kernel, the parser, the type checker and the native ports. Everything above that is `.lolo` running on the kernel. That includes the standard library, and most of the `orb` command itself: formatting, composing, releasing and most of the validator's lint rules are standard-library programs (more than two hundred of them), checked by the same validator they implement.

## Documentation

The documentation lives in [`docs/`](docs/README.md), generated from the same source as [orb.almadar.io/docs](https://orb.almadar.io/docs). Live examples link to their page on the site.

| Section | Start with |
|---|---|
| Getting started | [Introduction](docs/getting-started/introduction.md) · [Installation](docs/getting-started/installation.md) · [Quickstart](docs/getting-started/quickstart.md) · [Project structure](docs/getting-started/project-structure.md) |
| Core concepts | [Entities](docs/core-concepts/entities.md) · [Traits](docs/core-concepts/traits.md) · [Pages](docs/core-concepts/pages.md) · [Closed circuit](docs/core-concepts/closed-circuit.md) · [Composition](docs/core-concepts/composition.md) · [UI patterns](docs/core-concepts/patterns.md) · [Localization](docs/core-concepts/localization.md) |
| Rasm | [Overview](docs/rasm/overview.md) · [Layout and atoms](docs/rasm/layout.md) · [Design systems](docs/rasm/design-systems.md) · [Every host](docs/rasm/hosts.md) |
| Tutorials | [A complete orbital](docs/tutorials/beginner/complete-orbital.md) · [A task manager](docs/tutorials/beginner/task-manager.md) · [Guards](docs/tutorials/intermediate/guards.md) · [Cross-orbital events](docs/tutorials/intermediate/cross-orbital.md) · [A full app](docs/tutorials/advanced/full-app.md) |
| Reference | [Operators](docs/reference/operators.md) · [Behaviors](docs/reference/behaviors.md) · [Validation codes](docs/reference/validation.md) · [Reading state diagrams](docs/reference/avl.md) · [CLI](docs/downloads/cli.md) |

## Demos

Five programs built with Orb, each in its own folder under [`demos/`](demos) with its source, a README and a static build script. Each runs entirely in the browser and is live on [orb.almadar.io](https://orb.almadar.io).

| Demo | What it is |
|---|---|
| [Tower Defense](demos/tower-defense) | A space tower-defense game: the rules are one state machine, the art is WGSL shaders, drawn by Rasm on the GPU. |
| [Physics Lab 3D](demos/physics-lab) | Five 3D physics simulations (orbits, a projectile, waves, an electric field, a planetary system) you can turn and step. |
| [Web Apps](demos/web-apps) | Six everyday apps (tasks, CRM, notes, booking, a shop, a help desk) composed from the standard library, rows kept in your browser. |
| [Fieldnote landing](demos/landing) | A launch-campaign landing page with kinetic type, every pixel drawn by Rasm. |
| [Rasm Gallery](demos/rasm-gallery) | Every Rasm control, layout and motion atom on one canvas, under one switchable look. |

[Orb Coder](https://github.com/almadar-io/almadar-orb-coder), a coding agent that writes `.lolo` and checks it with `orb validate`, has its own repository.

## This repository

This repo is how `orb` reaches you, and the source of [orb.almadar.io](https://orb.almadar.io). It holds:

- the installers (`cli/install.sh`, `cli/install.ps1`) and the `@almadar/orb` npm launcher with its five platform packages (`@almadar/orb-<platform>`);
- the published binaries and GitHub releases;
- the site build (`pnpm build`), which also regenerates `docs/`;
- the reusable [`orb-advisory-redeploy`](.github/workflows/orb-advisory-redeploy.yml) workflow, which redeploys your app when an urgent release goes out:

```yaml
# .github/workflows/orb-advisory.yml in your app
on:
  repository_dispatch:
    types: [orb-advisory]
jobs:
  redeploy:
    uses: almadar-io/orb/.github/workflows/orb-advisory-redeploy.yml@main
    with:
      programs: "app.lolo"
      deploy-command: "npm run deploy"
    secrets: inherit
```

## Community and contributing

Report bugs and ask for features in [Issues](https://github.com/almadar-io/orb/issues), and talk with the team in [Discussions](https://github.com/almadar-io/almadar/discussions). To contribute, read [Contributing](docs/community/contributing.md). Orb is built by [Almadar](https://almadar.io) in Ljubljana, Slovenia.

## License

Documentation and site content: [CC BY 4.0](./LICENSE). The `orb` CLI and its npm packages: FSL-1.1-ALv2, free for any use except a competing product or service; each release becomes Apache 2.0 two years after it ships.
