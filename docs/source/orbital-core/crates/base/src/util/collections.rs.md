## The insertion-ordered map alias
Lines: 1-8
This tiny file defines IndexMap, the one insertion-ordered map every record type in the base crate uses. It is a type alias, which gives a second name to an existing type and costs nothing at run time. The alias has two generic parameters, K and V.

Two cfg attributes choose the definition at compile time. With the std feature, IndexMap is indexmap's own map with its default hasher. Without std, on a bare-metal build, the standard library's random state is not available, so the alias adds a third type parameter and names foldhash's fast RandomState as the hasher. The comment says order, not hashing, is the contract: iteration follows the order of insertion, which Value objects rely on so that object keys list in the order they were written.

Elsewhere the crate refers to crate::collections::IndexMap, for example ValueMap in value.rs, so changing the hasher for one target needs only this file.

```mermaid
flowchart LR
A[IndexMap] -->|std| B[default hasher]
A -->|no std| C[foldhash]
```
