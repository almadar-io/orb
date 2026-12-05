<!-- Generated from the Orb site docs (/docs/reference/behaviors) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Standard behaviors

The public @almadar/std library: every behavior a program can import with `uses`, by topic.

A standard behavior is an orbital you import with `uses Alias from "std/behaviors/<name>"` and compose trait by trait (`trait Local = Alias.traits.Trait -> Entity { … }`) or whole (`orbital Local = Alias.orbitals.Orbital { … }`). Each entry lists what a call site may touch: the traits, their events (renameable with `events {}`), what they emit, and their config knobs (set with `config {}`). States and transitions belong to the behavior and cannot change at a call site. Generated from the @almadar/std registry.

<a id="topics"></a>

## Behaviors

| Behaviors | behaviors |
|---|---|
| [UI core](../reference/behaviors/ui-core.md) | 291 |
| [Rasm](../reference/behaviors/ui-rasm.md) | 141 |
| [Games](../reference/behaviors/ui-game.md) | 82 |
| [Learning](../reference/behaviors/ui-learning.md) | 40 |
| [AVL](../reference/behaviors/ui-avl.md) | 12 |
| [Agents](../reference/behaviors/agent.md) | 23 |
| [Networking](../reference/behaviors/net.md) | 26 |
| [Authentication](../reference/behaviors/auth.md) | 13 |
| [Codecs](../reference/behaviors/codec.md) | 25 |
| [Storage](../reference/behaviors/store.md) | 39 |
| [Flow](../reference/behaviors/flow.md) | 26 |
| [Connectors](../reference/behaviors/connect.md) | 44 |
| [Operations](../reference/behaviors/ops.md) | 45 |
| [Developer tools](../reference/behaviors/dev.md) | 32 |
| [Machine learning](../reference/behaviors/ml.md) | 26 |

---

← [Host](../reference/operators/host.md) · [UI core](../reference/behaviors/ui-core.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors)
