<!-- Generated from the Orb site docs (/docs/downloads/cli) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# The orb CLI

Every orb command: validate, verify, compile, serve, and the tools around them.

`orb` (also installed as `orbital`) is one native binary. Install it from the [installation](../getting-started/installation.md) page.

<a id="check"></a>

## Check

```bash
orb validate app.lolo                 # 0 errors and 0 warnings is the bar
orb validate app.lolo --json          # findings with codes and source positions
orb verify app.lolo                   # play every transition in the Rust kernel
orb verify app.lolo --trait Checkout  # one trait at a time
orb verify app.lolo --all             # the Rust kernel, the JS runtime and the compiled app
orb test app.lolo                     # exhaustive state-machine tests
```

<a id="build"></a>

## Build and run

```bash
orb serve app.lolo --open             # compile and serve with the bundled runtime
orb compile app.lolo --output ./out   # write a full TypeScript app
orb compile app.lolo --mode client    # client only: a static site for browser-stored data
orb compile app.lolo --shell ios --renderer native-gpu   # other shells: typescript, rust, android
orb new my-app                        # scaffold a project
```

<a id="inspect"></a>

## Inspect

```bash
orb emit orb app.lolo                 # the lowered .orb JSON
orb resolve app.lolo --output app.orb # every import flattened
orb emit ts app.lolo --section Checkout   # generated code for one part
orb execute app.lolo --event PAY --payload '{"amount": 40}'
orb format app.lolo                   # pretty-print in place
orb evaluate '(math/clamp 12 0 10)'   # evaluate an expression
```

<a id="packages"></a>

## Behaviors and engines

```bash
orb list --global                     # installed orb packages, and whether each loads
orb add <package>                     # add one to a project
orb engines install --global          # the verify engines for --runtime / --compiled
orb signatures --out signatures.lolo  # the type catalog agents read
```

<a id="agent"></a>

## Agent

```bash
orb "Build a booking system for a small clinic"
orb --last "Add a cancellation fee"
orb fix app.lolo
```

See [generating programs with AI](../tutorials/advanced/ai-generation.md).

<a id="editor"></a>

## Editor integration

```bash
orb complete app.lolo --offset 512    # what may be written at a cursor, as JSON
orb embeds app.lolo                   # where each inline behavior embed sits
```

Exit codes: `0` means everything requested passed, `1` means a check failed, and `2` means a tool could not run.

---

← [Validation](../reference/validation.md) · [Agent skills](../downloads/skills.md) → · [Read this page on the site](https://orb.almadar.io/docs/downloads/cli)
