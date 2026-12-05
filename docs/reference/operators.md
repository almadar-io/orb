<!-- Generated from the Orb site docs (/docs/reference/operators) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Operators

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Every operator call is a Lisp form, `(op args…)`, with no infix and no method chains. Effects (`set`, `fetch`, `persist`, `emit`, `render-ui`, …) run inside a transition; the rest compute values in guards, effects and render bindings. A `(fn …)` lambda is legal only in the slot an operator declares for it. This reference is generated from the same registry `orb validate` checks against, so a name that is not here does not exist.

<a id="groups"></a>

## Operators

| Namespaces on this page | # |
|---|---|
| [Core](../reference/operators/core.md) | 44 |
| [Data](../reference/operators/data.md) | 126 |
| [Time and format](../reference/operators/time-format.md) | 34 |
| [Validation](../reference/operators/validate.md) | 24 |
| [Flow](../reference/operators/flow.md) | 30 |
| [Randomness](../reference/operators/random.md) | 24 |
| [Spatial](../reference/operators/spatial.md) | 45 |
| [Machine learning](../reference/operators/ml.md) | 73 |
| [Host](../reference/operators/host.md) | 38 |

---

← [AI generation](../tutorials/advanced/ai-generation.md) · [Core](../reference/operators/core.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators)
