## The i18n module root
Lines: 1-17
This file is the root of the i18n module inside the base crate's lang folder. It has no logic. Its module comment says what the folder holds: a central vocabulary table in tables, per-language canonicalisation in lang, structural orb JSON translation in translate, and the coverage gate in coverage. The lolo parser and the CLI's orb translate and orb i18n commands both build on this crate, so there is exactly one vocabulary owner for the compiled path.

The body is a list of pub mod declarations: coverage, lang, localize, packs, tables, translate and ui. Each line makes the file of that name a public child module, so other code can write the full path, such as i18n::lang. Two of the children, localize and ui, are not named in the comment, and packs handles language packs discovered from installed packages. A last declaration, pub mod orb_keys_test, is marked with cfg(test), so that test-only module is compiled only when running tests.

The language idea is modules and visibility. In Rust a mod line with no body tells the compiler to load the module from a file of the same name next to this one, and pub makes it reachable from outside the parent. The conditional attribute shows how test code stays out of release builds.

Everything else in the crate reaches the vocabulary through these seven paths. This file defines none of their contents, which live in the sibling files.

```mermaid
flowchart LR
A[i18n] --> B[tables]
A --> C[lang]
A --> D[localize]
A --> E[translate]
A --> F[coverage]
A --> G[3 more modules]
```
