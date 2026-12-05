<!-- Generated from the Orb site docs (/docs) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Orb documentation

Learn the language, compose the standard library, and look up every operator and behavior.

Orb programs are state machines with data and screens attached. Start with the introduction if you are new; jump to the reference if you know what you are looking for.

<a id="start"></a>

## Start here

- [Introduction](getting-started/introduction.md): what an orbital is and why the rule is the program.
- [Installation](getting-started/installation.md): the `orb` CLI on macOS, Linux and Windows.
- [Quickstart](getting-started/quickstart.md): write, validate and run your first program in five minutes.
- [Project structure](getting-started/project-structure.md): the files a program is made of.

<a id="concepts"></a>

## Learn the language

- [Entities](core-concepts/entities.md): the data an orbital owns, where it lives, who may read it.
- [Traits](core-concepts/traits.md): states, transitions, guards, effects, emits, listens and ticks.
- [Pages](core-concepts/pages.md): routes, and how traits share a screen.
- [The closed circuit](core-concepts/closed-circuit.md): the loop the compiler checks.
- [Composition](core-concepts/composition.md): importing behaviors and overriding them at the call site.
- [UI patterns](core-concepts/patterns.md): what `render-ui` can draw.
- [The standard library](core-concepts/standard-library.md): hundreds of behaviors, ready to bind.
- [Localization](core-concepts/localization.md): one program in several languages.

<a id="rasm"></a>

## Draw with Rasm

Rasm is how Orb draws: no HTML and no borrowed widgets, just Rasm atoms painted on the GPU, the same on the web, iOS and Android.

- [Overview](rasm/overview.md): what Rasm is and why Orb draws for itself.
- [Layout and atoms](rasm/layout.md): the surface, placing, painting, input and motion.
- [Design systems](rasm/design-systems.md): one `.lolo` file dresses a whole page.
- [Rasm on every host](rasm/hosts.md): web, iOS, Android and desktop, all on the GPU.
- [Atoms reference](reference/behaviors/ui-rasm.md): all 82 Rasm atoms.

<a id="tutorials"></a>

## Build something

Seven tutorials walk from a single orbital to a multi-orbital app: [a complete orbital](tutorials/beginner/complete-orbital.md), [a task manager](tutorials/beginner/task-manager.md), [UI patterns](tutorials/intermediate/ui-patterns.md), [guards](tutorials/intermediate/guards.md), [cross-orbital events](tutorials/intermediate/cross-orbital.md), [a full app](tutorials/advanced/full-app.md) and [generating programs with AI](tutorials/advanced/ai-generation.md).

<a id="reference"></a>

## Look it up

- [Operators](reference/operators.md): every function a program can call, generated from the compiler's registry.
- [Standard behaviors](reference/behaviors.md): every importable behavior and its call-site surface.
- [AVL](reference/avl.md): the visual language for orbitals and state machines.
- [Validation](reference/validation.md): what `orb validate` rejects, and why.
- [CLI](downloads/cli.md): every `orb` command.

---

[Introduction](getting-started/introduction.md) → · [Read this page on the site](https://orb.almadar.io/docs)
