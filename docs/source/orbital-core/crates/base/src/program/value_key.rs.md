## What this file is for
Lines: 1-15
This small module computes a structural key for a Value, the operation behind value/key. The key is one deterministic string. Equal values give equal keys, unequal values give different keys, and a record's field order does not change it. A list and a record never share a key, a NaN has a single key, and a lambda has none. Computing it is one walk over the value, so cost grows with its size.

The file starts with a cfg attribute that imports the std prelude when the std feature is off, a conditional compilation idea: a cfg attribute includes or drops code at compile time. The public function structural_key creates a String, calls write_key, and returns Result<String, String>. The error text explains why no key exists.

```mermaid
flowchart LR
A[structural_key] --> B[write_key]
B --> C[write_record_key]
C --> B
```

## Writing each kind
Lines: 16-60
write_key matches on the Value enum and appends a tagged form to the output string. Null is n, booleans are t and f, ints are i then the digits and a semicolon. A Number that is a whole number inside the i64 range is written exactly like the int, so Int 5 and Number 5.0 share a key, which agrees with their equality in value.rs. Other floats use d plus the debug format.

Bytes write their length and hex, strings write length and text, so the length prefix keeps different string boundaries from colliding. Arrays write brackets around each element key. Objects and sealed records go to write_record_key, and the sealed form is opened with a prefix naming its kind. A lambda returns Err. A blob writes its id.

The write! macro is used on a String through the core::fmt::Write trait, and its Result is ignored because writing to a String cannot fail. The question mark operator passes errors upward.

## Records and how the crate uses this
Lines: 61-73
write_record_key collects the fields into a vector of key and value references, sorts them by key with sort_unstable_by, then writes each key with its length and the value key. Sorting makes field order irrelevant. Length prefixes again avoid ambiguity.

Elsewhere in the crate, the value/key operator calls structural_key, and anything that needs to compare, deduplicate or index Values without relying on map order can use the string. The operator wiring is defined outside this file.
