<!-- Generated from the Orb site docs (/docs/getting-started/project-structure) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Project structure

The files an Orb program is made of, and the ones the compiler writes.

An Orb program can be a single `.lolo` file. As it grows, a few more files join it, and the compiler writes others you never edit.

<a id="source"></a>

## What you write

<a id="generated"></a>

## What the compiler writes

- **`.orb`** is the JSON form of a program: `.lolo` lowers to it losslessly, and it is what the runtime and the validator read. `orb emit orb app.lolo` prints it.
- **`orb resolve app.lolo --output app.orb`** writes the fully resolved program: every import flattened, every reference inlined. A program that uses `uses lazy` also gets a `lazy/` folder with one `.orb` per lazily loaded behavior, and a program with `locales` gets one merged catalog per locale beside it.
- **`orb compile`** writes a full application (TypeScript by default) to `--output`. Never edit it: change the program and compile again.

<a id="imports"></a>

## Imports

`uses` names where a behavior comes from:

Behavior packages are installed, not built in: `orb list` shows what is available, and `orb add <package>` adds one to a project.

<a id="next"></a>

## Next

The [entities](../core-concepts/entities.md) page starts the tour of the language.

---

← [Quickstart](../getting-started/quickstart.md) · [Entities](../core-concepts/entities.md) → · [Read this page on the site](https://orb.almadar.io/docs/getting-started/project-structure)
