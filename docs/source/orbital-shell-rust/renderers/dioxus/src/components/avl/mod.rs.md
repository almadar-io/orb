## The avl module
Lines: 1-1
This file is a module index with a single line, pub mod schema. In Rust, a mod declaration tells the compiler to load another file as a child module, here schema.rs next to this file, and pub makes that child visible to code outside the avl module. There is no logic here.

The avl folder sits under the components of the Dioxus renderer. The only child it declares is schema, which turns pattern props into a program schema. The rest of the crate reaches that function by the path of the avl module followed by schema.

```mermaid
flowchart LR
A[avl mod] --> B[schema]
```
