## What this file is for
Lines: 1-34
This file lets a program document write a repeated expression subtree once. The doc comment ties it to gap G-CROSS-637. Inside to_vec_with_defs, a list or record that another holder shares is written the first time as an object with a def key and a value, and afterwards as an object with only the def key. Reading resolves each id against the document own interning scope. Outside the scope a program is written as before, and the doc says this is storage only: a document read back equals the plain encoding.

DEF_MARKER is the key text. WriteScope holds a map from a node address to an id and the next id. The scope lives in a thread_local static, a value with one copy per thread, holding a RefCell of an Option. RefCell allows changing the value through a shared reference, checked at runtime instead of compile time. The const block initializer makes the static cheap to create.

Close is a struct whose Drop implementation clears the scope. Drop is a trait whose method runs when a value goes out of scope, so the cleanup happens even if the writer returns early or panics. to_vec_with_defs sets the scope, binds Close to a variable named with an underscore so it lives until the end of the function, and calls serde_json to_vec. The generic bound is serde Serialize plus the relaxed bound question mark Sized, which lets the function take a slice or a trait object.

```mermaid
stateDiagram-v2
[*] --> Outside
Outside --> Writing : to_vec_with_defs
Writing --> Outside : Close dropped
```

## The reading flag
Lines: 36-57
READING is another thread_local, a Cell of bool. EndRead is a guard that restores the earlier flag on drop. reading_program takes a closure called read, bound as impl FnOnce, which means it can be called once and may consume what it captures. It sets the flag to true with replace, which returns the old value, and the guard puts it back after the read ends. This pattern, a guard that restores state on drop, is common in Rust for scoped settings. reading answers whether a program document is being read, so def is a reference there and an ordinary key elsewhere. Both are pub with crate in parentheses.

## Deciding how to write a node
Lines: 59-82
DefWrite is an enum with Plain, First with an id and Reference with an id. decide takes the address of a node as a usize and a flag for whether another holder shares it. If it is not shared, the answer is Plain. Otherwise it borrows the scope mutably through with and borrow_mut. If there is no scope it is Plain, if the address has an id it is a Reference, and otherwise it takes the next id, records it and answers First. The nested match on Option shows how enums express three outcomes without flags.

```mermaid
flowchart LR
A[decide] --> B[Plain]
A --> C[First id]
A --> D[Reference id]
```

## Tests and how the crate uses it
Lines: 84-222
The tests build an SExpression with a repeated object and check that the bytes with defs are shorter, that a color appears once, and that reading back gives the plain encoding. Controls show that outside the scope nothing changes, and that a tree with no sharing has no marker. Edge tests show that a reference to an id never written is refused, that a definition with an extra key is refused, and that a program with repeated transitions reads back the same through program_from_json and parse_schema. Another control shows the marker as a string value is text, not a reference, and that outside a program document the marker is an ordinary key.

The writer side is called by the json_value module with decide, and the reader side by the value deserializer through reading, both defined elsewhere in the crate. The lib file lists this module in the program group.
