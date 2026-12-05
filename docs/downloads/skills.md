<!-- Generated from the Orb site docs (/docs/downloads/skills) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Agent skills

Teach any coding agent to write valid .lolo, with the same catalog and checks the compiler uses.

Any coding agent can write Orb programs. It needs the language's vocabulary, a way to see what is valid at a cursor, and a checker it cannot argue with. All three ship in the CLI.

<a id="signatures"></a>

## The catalog

```bash
orb signatures --out signatures.lolo
```

`signatures.lolo` is the typed catalog of every operator, pattern, struct and installed behavior contract, written in `.lolo` itself. Give it to the agent as reference: it is what the compiler checks against, so it is always current.

<a id="complete"></a>

## Completion

```bash
orb complete app.lolo --offset 512
```

`orb complete` answers what may be written at a position: keywords, effect operators, pattern tags and props, import paths and the typed config keys of a referenced trait. It never invents a name and works on unfinished code.

<a id="validate"></a>

## The checker

```bash
orb validate app.lolo --json --deny-warnings
```

Every finding carries a code, a path, a message, a suggestion and a source span. Agents loop on it until the program reports 0 errors and 0 warnings. `orb verify --json` adds the behavioural checks.

<a id="loop"></a>

## A working loop

1. Read `signatures.lolo` and the [language guide](../core-concepts/traits.md).
2. Prefer composing a [standard behavior](../reference/behaviors.md) over writing a state machine.
3. Write the program, then run `orb validate --json --deny-warnings`.
4. Fix every finding at its source position and validate again.
5. Run `orb verify` before calling it done.

The built-in agent (`orb` with no command) follows exactly this loop.

---

← [CLI](../downloads/cli.md) · [Contributing](../community/contributing.md) → · [Read this page on the site](https://orb.almadar.io/docs/downloads/skills)
