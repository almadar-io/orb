## What this file is for
Lines: 1-19

This file holds the quote and quasiquote forms: an S-expression kept as data instead of being evaluated. The header explains the encoding. The IR of a quote is an array of the word quote and a body string. The body is canonical JSON of the quoted expression, with object keys sorted and whole numbers written without a fraction, and every at sign is written as a JSON escape. Because the body holds no raw at sign, no binding interpolation or rewrite can reach inside it, and any JSON parser restores the original. The TypeScript package @almadar/core produces the same bytes, and a shared fixture checks that.

The file sits in the schema module of orbital-core. It imports from_json_str and the SExpression type. QUOTE_HEAD is the head word, and MAX_EXACT_INT is two to the power 53, the largest whole number JSON carries exactly.

```mermaid
flowchart LR
A[quote_expr] --> B[encode_quote_body]
B --> C[canonical]
D[decode_quote_body] --> E[SExpression]
F[quote_body_of] --> D
```

## Encoding and decoding
Lines: 21-93

canonical turns an SExpression into a serde_json::Value. It matches each variant. A number with no fraction and a small magnitude becomes an integer, which uses a match guard on the Number arm, and any other number goes through Number::from_f64, with null for a value that is not finite. An Object arm collects the keys, sorts them and inserts in order, which makes the output stable.

encode_quote_body serializes the canonical value and replaces each at sign with the six characters of its JSON escape. decode_quote_body reads the text back with from_json_str and ok, returning None when the body is not JSON. quote_expr builds the two-item array. quote_body_of checks the shape with a match on a slice-like Shared array and a nested tuple pattern, with a guard on the head. quoted_oir_value does the same for IR values so a literal emitter can write the quoted data directly.

## Quasiquote templates
Lines: 95-208

A quasiquote is a quoted template whose unquote holes are live. QuasiquoteError is an enum for three faults: a nested quasiquote, an unquote inside an unquote, and an unquote with the wrong number of operands. Display gives each a message.

headed returns the items of an array whose first item is a given head, using a lifetime a to tie the returned slice to the input. contains_head searches recursively with any. extract_holes walks a template and replaces each unquote with a marker holding the hole index, pushing the live expression into a Vec passed by mutable reference. Errors are returned with Result. It collects children into a Result with collect, and sorts object keys first so the numbering of holes does not depend on map order.

quasiquote_expr builds an array of the quasiquote head, the encoded body and then the holes. quasiquote_of reads the body and holes back, returning a tuple of a string slice and a slice of expressions, using a slice range to take the items after the first two.

How the crate uses it: format.rs prints quote and quasiquote forms using quote_body_of, quasiquote_of and decode_quote_body, and row_route.rs reads quoted lambdas through the same helpers.
