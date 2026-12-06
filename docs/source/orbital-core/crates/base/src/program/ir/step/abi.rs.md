## What this file is for
Lines: 1-35

This file describes the symbols that compiled step code calls. The symbols are not written by hand: they are derived as data from the installed operator table. Each operator with a value entry, strict or site, gets one symbol, and each effect gets one. An operator in form mode, or a head the table gives no mode and no side effects, gets none. The file is the abi child of the step module in orbital-core.

Entry is a Copy enum with three arms: Strict, where operands are values evaluated left to right before the call; Site, where values come with the call site's literal marks and callables; and Effect, which the kernel runs by name. It derives the serde traits with a lowercase rename.

Symbol is a plain struct with the head name, the link name, the entry, a minimum arity, an optional maximum arity where None means variadic, and a list of lazy operand positions. Using Option for the maximum is Rust's way to say a value may be absent without a sentinel.

```mermaid
flowchart LR
A[symbol_table] --> B[symbol_of]
B --> C[link_name]
B --> D[Symbol]
D --> E[Entry]
```

## link_name and symbol_of
Lines: 37-68

link_name builds a link name starting with orb_op_ and then walks the bytes of the name. A lowercase ASCII letter or digit is kept, and every other byte becomes an underscore and two lowercase hex digits. The comment says this is injective, so two heads never share a link name. It uses bytes, is_ascii_lowercase, push, and the format macro with the colon 02x specifier for padded hex.

symbol_of takes a name and a reference to an EmbeddedOperator, a type defined in the language registry module, and returns Option of Symbol. It matches on the optional evaluation field: Strict gives an empty lazy list, Site clones the lazy operands, Form returns None early, and a missing evaluation with has_side_effects set is an effect. The match mixes Some patterns with a guard-like None arm that has an if condition.

## symbol_table
Lines: 70-80

symbol_table takes any iterator of name and operator reference pairs. Its parameter is impl IntoIterator with item type of two references sharing a lifetime marker. It filter-maps through symbol_of, collects into a Vec, then sorts by name so the output is the same whatever the order of the source map.

## Tests and how the crate uses it
Lines: 82-166

The tests build EmbeddedOperator values from JSON through from_json_value, extending a base object. They pin link names for slash, plus sign, camel case and underscore names, and check that three names differing only in an escaped byte get different link names. They check that strict, site and effect heads get the matching entry and arities, that a form head and a pure head get no symbol, and that the table order is stable under reversal.

The code generators in the shells call symbol_table to learn which symbols compiled code may call. The Op variants Call, SiteCall and Effect in the parent file refer to these operators by head name.
