## What this file is for
Lines: 1-34
This module is the native host's answerer for the kv family of asks: kv/get, kv/put, kv/delete, kv/scan and kv/batch. The os answerer routes those asks here by family. The host owns the namespace kv, app, locale, store; the kernel names only the store. The doc comment pins the on disk layout so it is identical to the Node renderer's: one JSON file per store with keys in UTF-8 byte order and no whitespace, written by serializing the whole store to a temporary file, syncing it and renaming it over the real file, which makes kv/batch one atomic commit. Without a state directory the store is a map in memory.

KvTable is a type alias for BTreeMap<String, Value>, a sorted map whose String order is byte order, which is what gives sorted output for free. KvMedium is an enum with two variants: Memory holding a HashMap of tables and Directory holding a PathBuf. KvStores holds an RwLock around an optional app and locale pair, and a Mutex around the medium. These come from orbital_core_base::sync, a crate wrapper, so the same code builds for hosts with and without std.

## Constructing the stores
Lines: 36-74
Default is implemented by hand: it gives no namespace, so every kv ask is unsupported until the host names an app and locale. The memory and directory constructors set a namespace at once. name takes a write lock and returns false when a name is already set, so the first name stands. namespace reads under a read lock and clones the optional pair. Reader writer locks allow many readers or one writer.

## Argument checks and JSON writing
Lines: 76-201
fail builds an OsError whose message begins with the op name. check_segment accepts only non empty names of letters, digits, dot, underscore and dash, and rejects dot and dot dot, which keeps a store name from escaping its directory. string_arg returns a borrowed &str from the argument slice, and its lifetime parameter 'a ties the result to the slice it came from, which is how Rust proves the borrow stays valid.

check_json walks a Value and refuses non finite numbers, ints beyond two to the 53rd (a JavaScript host could not read them back), bytes, lambdas, sealed values and blobs. try_for_each stops at the first error in arrays and objects. json_text and write_json write the compact JSON text by hand, using js_number_string for JavaScript number spelling and serde_json only to escape strings. serialize_table writes the whole store as one object in key order.

```mermaid
flowchart LR
A[kv ask] --> B[check_segment]
A --> C[check_json]
C --> D[write_json]
D --> E[serialize_table]
```

## Reading and committing files
Lines: 203-252
store_file builds the directory and file path from state dir, kv, app, locale and store. load_file reads the file, treats a missing file as an empty table, and reports a corrupt file or a non object as an io error. Matching on e.kind() in a guard arm handles the not found case separately from other errors.

commit_file makes six random bytes, writes them as hex into a temporary name next to the file, then in an immediately called closure creates directories, writes, calls sync_all and renames over the target. The closure returns std::io::Result so question marks can be used inside it, and on any error the temporary file is removed before the failure is reported. Rename over an existing file is the atomic step.

## with_table and batch operations
Lines: 254-348
with_table is generic over a return type R and takes a closure bound FnOnce(&mut KvTable) -> Result<(R, bool), OsError>. It checks the namespace, validates the segments, locks the medium and, depending on the medium, loads the table, runs the closure and writes back only when the closure's boolean says the table changed. For memory it clones the table and inserts it back on commit. Holding the mutex for the whole operation makes each ask one critical section.

BatchOp is an enum of Put and Delete. batch_ops parses the ops argument into a Vec, checking every item is an object with a string key and a kind of put or delete, validating put values with check_json, and collecting the iterator of Results into one Result, which stops at the first error.

## Answering an ask
Lines: 350-463
obj is a const generic helper: it takes an array of N pairs and builds an object Value. answer is the public entry. It checks the store name and decides a read or write mode, validates arguments per op, and only then checks the host's grants with an OsRequirement::Kv, returning Denied when no grant covers the store and mode. That order, invalid then denied, is stated in the doc comment.

Then a match runs each op through with_table. Get returns found and the value without committing. Put inserts and commits. Delete commits only if the key existed. Scan uses the BTreeMap range from the prefix, take_while on byte prefix and take for the limit. Batch applies all ops in one closure so the single commit is atomic. The os answerer elsewhere in the host calls answer, passing its OsHost with grants and handles.

```mermaid
sequenceDiagram
OsHost->>answer: kv op and args
answer->>answer: check args then grants
answer->>KvStores: with_table
KvStores->>answer: result
```
