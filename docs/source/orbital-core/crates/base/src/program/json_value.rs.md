## What this file is for
Lines: 1-36

This file is the kernel's JSON boundary. It converts between the runtime Value type and JSON text in the way JavaScript does, and it reads JSON text with a depth limit that every host shares. It sits in orbital-core under program, and the rest of the crate calls it instead of serde_json directly.

value_to_json maps each Value variant to a serde_json::Value by exhaustive match. Numbers follow JavaScript rules: a whole number is written without a decimal point, and one that cannot be a finite JSON number becomes null. Bytes become base64 text, a sealed value is written as its fields, a blob as a marker object, and a lambda as null because it has no JSON form. The function recurses with map and collect.

## JavaScript style text writers
Lines: 37-72

js_json_string and js_json_string_pretty are generic over any type that implements serde::Serialize, with the relaxed size bound written question mark Sized, so they accept unsized types such as slices. They convert the value to a JSON tree and write it with write_js_json, so every number goes through js_number_string. value_json_string writes a Value directly without an intermediate tree, so a large value costs only its text.

value_json_string_with_defs handles shared nodes. It counts how often each list or record node, identified by pointer address, appears, and keeps those seen more than once in a HashSet. It then writes them in full the first time as an object with a def id and a value, and afterwards as just the id. If nothing repeats, the output is the plain text. The Option of Defs is built with then, which gives Some only when the set is not empty.

## Writing nodes
Lines: 74-244

Defs holds the repeated pointer set and the ids handed out. node_at returns the address of a non-empty list or record using Shared::as_ptr cast to usize, and count_nodes walks the value and stops descending into a node it has already counted. write_value_json checks the table and writes a reference or a definition; write_node_json writes the actual JSON.

Inside write_node_json a local closure called newline captures the indent and adds a line break and indentation when pretty printing. Arrays and objects write separators, optional newlines, and keys quoted through serde_json::to_string. The code uses expect where a string cannot fail to serialize. write_js_json does the same over serde_json::Value, with a match on whether a number is a float.

```mermaid
flowchart LR
A[value_json_string_with_defs] --> B[count_nodes]
A --> C[write_value_json]
C --> D[write_node_json]
D --> C
```

## Tests for number text
Lines: 246-323

The first tests module checks that numbers print as ECMAScript does, such as 1e+21 and null for NaN, that the writer matches serde_json when no float is involved, and that the direct writer equals the tree route for several values. One test shows that key order is kept. A control test shows serde_json's own text for one float differs, which is why this file exists.

## Depth limit and deep parsing
Lines: 325-409

MAX_JSON_DEPTH is 8192. DeepJsonError has TooDeep and Json variants, with a Display impl and a From impl, which lets the question mark operator convert a serde_json error automatically. check_depth scans bytes with a small state machine for strings and escapes, counts brackets, and refuses text that nests too deeply. A tuple assignment initializes four variables at once.

on_deep_stack is defined twice with cfg attributes. With the std feature, it calls stacker::grow to run the parser on a larger stack when the text is deep; without std it just runs the closure. from_deep_json is generic over DeserializeOwned, pre-scans the depth, disables serde_json's own recursion limit, deserializes and checks there is no trailing text with end.

## Entry points
Lines: 411-491

holds_def_key scans for an object key named like the def marker. program_from_json reads a program document: text with def records is read as a shared Value with every record resolved and then converted to the target type, while other text goes the normal way. from_json_slice and from_json_str are the kernel's one text entry, mapping a depth error to a custom serde_json error. deserialize_via_value reads through a serde_json::Value so a heavy derived reader is compiled once, which is a compile-time size trick. from_json_value deserializes from a borrowed Value without cloning it. parse_deep_json words failures as parse, the thing being read, and the error.

## Remaining tests and how the crate uses them
Lines: 493-663

More test modules check the depth bound, with a helper that builds nested brackets, a float round trip over 200000 random floats using a small xorshift generator, entry behavior against serde_json, the def writer with a repeated style value, and reading a recursive SExpression at the full bound. One test uses core::mem::forget so dropping a very deep tree does not overflow the test thread's stack.

The rest of the crate calls from_json_str, from_json_value and the writers instead of serde_json, which gives every host the same depth limit and number text.
