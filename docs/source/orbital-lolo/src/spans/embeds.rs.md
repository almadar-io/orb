## What this file is for
Lines: 1-22

When a .lolo file embeds a behavior inline, such as a Button trait written inside a render-ui tag, lowering gives the new trait a made-up name of the form Inline, a short name and a number. That name exists only in the .orb output. This file maps each such trait back to the opening angle bracket of the embed in the source, so an editor can change the embed's attributes.

The file defines InlineEmbed, a plain struct with five public fields: the orbital name, the trait name, the behavior path, and a one-based line and column. It derives Debug, Clone, PartialEq, Eq and Serialize. Deriving a trait asks the compiler to generate its implementation field by field. The serde rename attribute makes the trait_name field appear as trait in JSON, since trait is a reserved word in Rust and cannot be a field name.

## The inline_embeds function
Lines: 23-45

inline_embeds takes a source string slice and returns a Result with a vector of InlineEmbed or a ParseError. It calls parse from the parser module, imported with use, and the question mark passes a parse failure to the caller.

The rest is an iterator chain. It walks the orbitals, uses flat_map to walk each orbital's traits, keeps only traits whose is_inline_synthetic flag is set, and then uses filter_map to build an InlineEmbed from the trait's reference when one exists. The inner closure is marked move so it takes ownership of the orbital reference it needs, which lets the closure outlive the outer one's stack frame. Strings are cloned because the result must own its data after the parsed program is dropped. The line and column come from the trait's span.

```mermaid
flowchart LR
A[Source text] -->|parse| B[Program]
B --> C[Orbitals]
C -->|is_inline_synthetic| D[Traits]
D --> E[InlineEmbed]
```

## The tests
Lines: 47-146

The test source has two orbitals and three embeds, with non-ASCII text before one tag. The first test lowers the same source and checks that every embed's trait name is present in the lowered .orb trait list and that the reported position really holds an angle bracket. It matches on the TraitReference enum, whose Inline and Reference variants are defined in orbital_core_base.

The second test checks that the counter runs across orbitals, that names are unique, and that columns count characters rather than bytes. The third is a control: a named trait that references a behavior is not an embed, so the result is an empty vector.

## How the crate uses it
Lines: 146-146

This module sits in the spans group of orbital-lolo next to the source map and the .orb JSON spans. It is a read-only view over the parser's output. Which tools call inline_embeds is not shown in this file.
