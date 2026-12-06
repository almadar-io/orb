## What this file is for
Lines: 1-75
This file interns program strings and expression subtrees. Interning means that equal text shares one allocation while a program is read, and so does every list or object whose children are the same shared nodes in the same order. The table lives only for the outermost scope call on the thread and is dropped with it, so nothing outlives the parse.

Table is a private struct with sets and maps keyed by hashes: held strings, expression nodes, value nodes, a collision list, definitions for def references and counters. It sits in a thread_local static, a variable with one copy per thread, inside a RefCell of an Option; RefCell checks borrow rules at runtime so a shared static can be changed. Stats is a public Copy struct for the counters. Reset is a guard whose Drop implementation clears the table, but only if this call opened it.

scope takes a closure bound as impl FnOnce and returns its result. It opens a table only if none exists, so a nested call joins the outer one. The boolean answer is kept in Reset, which runs on drop even if the read panics.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : scope opens table
Open --> Open : nested scope joins
Open --> Closed : Reset drops table
```

## Interning strings
Lines: 77-135
shared looks up text in the held set. If a table is active it counts the request, returns a clone of the held Shared string when it has one, and otherwise makes a new Shared string and holds it. Shared is defined in the value module, as a reference counted string handle. Without a table it just allocates. shared_owned does the same for an owned String and reuses its buffer when it is the first of its text, which saves a copy. stats returns an Option of counts, and held returns how many strings are held, using map_or for zero outside a scope.

## Interning expression nodes
Lines: 137-232
same compares two SExpression nodes shallowly: scalars by value, with numbers compared by their bit patterns so that a nan or minus zero is handled precisely, and strings, arrays and objects by pointer identity using Shared ptr_eq. hash_node hashes a node the same way, mixing a tag byte with the value or with the address of the shared allocation, cast through a raw pointer to usize. Hashing the address works because children are already interned, so equal content means the same address.

hash_items builds a DefaultHasher, feeds the seed and each child and calls finish. same_fields compares two objects field by field. list and record look up the content in the node map, using entry and or_default to get a bucket of candidates, and use find with the matches macro and a guard to see if one has the same children. If none matches, a fresh node is made and added. The comment says a merge is never partial: two nodes are one only when every child is the same shared node.

## Interning value nodes
Lines: 234-328
same_value and hash_value repeat the idea for the Value enum, which has more variants: Int, Bytes, Lambda, Sealed and Blob. mergeable says lambdas, sealed values and blobs are never merged, using the matches macro with a negation. held_node is a generic helper taking a mutable table, a hash, the data, a comparison closure and a constructor closure bound as FnOnce. It keeps the first node of a hash with no list of its own, and only a second distinct node with the same hash goes into the collided list, which saves memory because collisions are rare. value_list and value_record use it, with a match guard that skips interning when any child is not mergeable.

```mermaid
flowchart LR
A[value_list] --> B[hash_value]
B --> C[held_node]
C --> D[values map]
C --> E[collided map]
```

## Key vocabulary and definitions
Lines: 330-418
KeyVocabulary is a struct for a store: it keeps one Shared string per field name, so a stored row costs its values and not a copy of every name. key returns the held copy or adopts the given one. row takes a Value by value, with let else returning it unchanged if it is not an object. It collects canonical keys, and if every key is already the held copy it returns the same object without allocating; otherwise it builds a new ValueMap with the canonical keys. len and is_empty complete it.

define, defined, define_value and defined_value store and fetch the subtrees written as def records in def_refs. They use the table, and return a String error outside a scope or for an id never written. Result with a String error is simple here because the caller turns it into a parse error.

The value deserializer and the schema parser call scope and shared while reading a program, and the store calls KeyVocabulary row. Those callers are defined elsewhere in the crate.
