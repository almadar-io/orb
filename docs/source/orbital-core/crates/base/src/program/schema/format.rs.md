## What this file is for
Lines: 1-31

This file prints an S-expression in the surface form of .lolo. It is the Rust twin of formatSExpr in @almadar/core, which is checked by a shared parity fixture. It sits in the schema module of orbital-core and re-exports format_sexpr through that module. The imports bring in quote helpers from the sibling quote module, the SExpression type, and js_number_string for JavaScript-style number text.

format_sexpr is the entry point and matches on SExpression. A literal array is checked first for a quote form, then a quasiquote form. A quote prints as the quote head and its decoded body. If the body cannot be decoded, raw_body prints it as a string. A quasiquote also gets its holes. Any other array goes through format_list, and an object goes through format_object. The closure argument, written as a reference to a dyn Fn, lets the same list and object printers work for plain expressions and for templates.

```mermaid
flowchart LR
A[format_sexpr] --> B[format_list]
A --> C[format_object]
A --> D[format_atom]
A --> E[format_template]
```

## Templates, lists and objects
Lines: 34-83

format_template prints the body of a quasiquote. When it meets an array of the unquote head and a number, it looks up the hole at that index and prints it as a full expression, using map_or_else with a default of null. Everything else is printed recursively with itself as the callback.

format_list prints a call when the first item is a string: parts are made from the head and the formatted rest, built with iter::once, chain and map, and joined with spaces in parentheses. Otherwise it prints a literal array in square brackets. Passing the callback by reference, each: &dyn Fn, is a trait object use, and each is passed to map directly because a reference to a closure is itself callable.

format_object prints an empty map as braces, sorts the keys and prints key, colon and value, joined by commas. Sorting makes the text deterministic.

## Atoms and how the crate uses it
Lines: 85-94

format_atom prints null, booleans, numbers through js_number_string, a string starting with an at sign bare, because it is a binding, and any other string quoted through serde_json::to_string with an expect. Arrays and objects fall back to format_sexpr.

How the crate uses it: tools that show a stored expression to a person call format_sexpr. Because it follows the TypeScript version, both sides print the same text.
