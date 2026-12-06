## What this file is for
Lines: 1-20
This file gives the one writer that every schema serialization routes through, so the output of the compiler is byte-identical from run to run. The module comment explains the problem. serde_json is built with the preserve_order feature, so a JSON object keeps insertion order, and two resolves of the same schema could print keys in different orders even though nothing changed. The fix is to sort every object's keys just before writing text. Arrays keep their authored order, because order is meaningful there, for example transitions and traits.

The comment says four local copies of this recursive sort existed before and that this file is now the one production owner. It lives in orbital-core because that crate is upstream of all four users. The cfg line imports the std prelude when the std feature is off, and the file imports serde_json::Value.

## Sorting keys
Lines: 22-43
canonical_json takes a borrowed Value, clones it and calls into_canonical_json. into_canonical_json takes an owned Value by mutable binding, sorts it in place, and returns it. The owned version means a large tree is never held twice. sort_keys is a private recursive function that takes a mutable reference and matches on the Value enum. For an object it calls the map's sort_keys method and then applies itself to every value with values_mut and for_each. For an array it applies itself to each element with iter_mut. Other values are left alone.

Passing a function name such as sort_keys directly to for_each, in place of a closure, works because a function item implements the Fn traits.

## Canonical text
Lines: 45-54
to_canonical_string_pretty is generic over any T that implements serde::Serialize. It converts the value to a serde_json Value with to_value, sorts it, and prints it with to_string_pretty. The question mark operator returns the serde_json error from the first step. to_canonical_string does the same without whitespace and is described as the bytes a device bundles and loads. Both return serde_json::Result<String>. A trait bound on the generic parameter says what the caller must provide.

```mermaid
flowchart LR
A[any Serialize value] --> B[to value]
B --> C[canonical json]
C --> D[pretty text]
C --> E[compact text]
```

## Tests and how the crate uses it
Lines: 56-142
The tests check that the compact form equals the pretty form without whitespace, that a HashMap with 64 keys prints in sorted order every time, that array order survives, that objects are sorted recursively, that scalars pass through, that the owned and borrowed forms give the same bytes, that text parses back to the same tree, and that sorting twice changes nothing. Callers across the compiler, lolo and cli crates use canonical_json, into_canonical_json and the two string functions wherever they write a schema file or compare against a golden file.
