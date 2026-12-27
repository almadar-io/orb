<!-- Generated from the Orb site docs (/docs/getting-started/quickstart) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Quickstart

Write a program, validate it, verify it and run it, in five minutes.

This walkthrough builds a counter: one orbital with one trait. It is small, but it is a complete Orb program, and every step is the same for a large one.

<a id="write"></a>

## 1. Write the program

Create `counter.lolo`:

<a id="validate"></a>

## 2. Validate

```bash
orb validate counter.lolo
```

The bar is **0 errors and 0 warnings**. Try breaking it: delete the `RESET -> ready` transition and validate again. The compiler reports that the Reset button sends an event no state handles. That is the closed circuit at work: every affordance must lead somewhere.

<a id="verify"></a>

## 3. Verify

```bash
orb verify counter.lolo
```

Verification plays every transition and checks that it does what it declares: the state it lands in, the effects it runs, the screen it renders.

<a id="run"></a>

## 4. Run it

```bash
orb serve counter.lolo
```

Open `http://localhost:3030` in your browser. `orb serve` compiles the program to a TypeScript app and serves it with a bundled runtime, with no Node.js needed. Here is the same program, running on this page:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/getting-started/quickstart)

What happens when **INCREMENT** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/getting-started/quickstart)

<a id="compile"></a>

## 5. Compile it

```bash
orb compile counter.lolo --output ./counter-app
```

This writes a full application you can deploy anywhere. The program is the source; the generated code is never edited by hand.

<a id="next"></a>

## Next

Learn what each part does: [entities](../core-concepts/entities.md), [traits](../core-concepts/traits.md) and [pages](../core-concepts/pages.md). Or follow the [complete orbital tutorial](../tutorials/beginner/complete-orbital.md).

---

← [Installation](../getting-started/installation.md) · [Project structure](../getting-started/project-structure.md) → · [Read this page on the site](https://orb.almadar.io/docs/getting-started/quickstart)
