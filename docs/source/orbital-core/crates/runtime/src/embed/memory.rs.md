## What this file is for
Lines: 1-47

This file is a string-in, string-out facade over the in-memory entity cache, for hosts that cross a boundary such as a C ABI, JNI or WASM and can only pass text. MemoryStoreApi wraps an InMemoryEntityCache, defined in the entity_source module, and every method takes and returns JSON text or a Result with a String error.

The top of the file imports the entity source types, the row query capability types, Value, the serde bounds DeserializeOwned and Serialize, and BTreeMap. parse_checked is a generic function bounded by DeserializeOwned, a trait meaning the type can be read from data with no borrowed lifetime. It parses text to a serde_json value and then validates it by a contract name: EntityRow, RowWriteOp or RowWriteBatch. A match on the contract string picks the validator, and an unknown name returns an error. The last line converts to the typed value with from_json_value, using map_err to turn the error into a String.

validate_entity_row demands an object whose id, when present, is a string. validate_row_write_op demands an object whose guard is omitted or a predicate and never null, and validates any data row inside. The validators run before any write, so a malformed input never mutates a row.

## Helpers and the struct
Lines: 44-56

MemoryStoreApi derives Default so its constructor is trivial. parse and json are two private generic helpers: parse reads text into any DeserializeOwned type through parse_deep_json, and json writes any Serialize value to a JavaScript readable JSON string through to_js_readable_json. Both come from the base crate. Generic functions with trait bounds let each method use the same helper for different types.

```mermaid
flowchart LR
A[text input] --> B[parse_checked]
B --> C[validators]
C --> D[typed value]
D --> E[InMemoryEntityCache]
E --> F[json output]
```

## The methods
Lines: 57-158

The impl block lists the facade. get_by_id, list, create and update call the cache. get_by_id calls find and serializes an Option; the question mark operator passes the error up. update builds a RowWriteOp::Update with a guard of None and calls write_where. write_where on the cache returns an Option of Result, so the code uses ok_or with a message and then a second question mark: the double question mark first unwraps the Option turned into a Result, then the inner Result. That is how it says the store does not support conditional writes.

query_page and query_ids match on the QueryAnswer enum, which has Rows, Declined and Failed variants, and turn the last two into error strings. write_where and write_batch parse with the checked contracts. query_capabilities returns the full capability set. write_capabilities takes the full set and turns the rekey flag on. bind_collection aliases an entity type to a collection, clear empties the rows, and snapshot builds a BTreeMap from every entity type to its rows by collecting an iterator of Results into one Result, which stops at the first error.

## Tests and how the crate uses it
Lines: 160-356

The test module has a helper decoded that parses a JSON result. The tests cover several behaviors. CRUD and aliases show two entity names bound to one collection share rows, a missing update returns not-found and a create gives ids like Note-1. Guarded writes show a refused guard, an atomic batch that rolls back and a stop batch that keeps its first create, and a duplicate-id answer. A query test shares policy, filter, window, order, ids and nearest vector semantics. Further tests show malformed text does not change rows, clear keeps aliases, and raw native type checks refuse a null guard or a non-string id before any batch prefix write. A last test keeps the outcomes for missing guards and null comparison values.

The embed module exposes this type to the host bindings, which are defined elsewhere; the file carries no rules of its own beyond input validation and the text boundary.
