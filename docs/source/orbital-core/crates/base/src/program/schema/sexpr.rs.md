## What this file is for
Lines: 1-44

This file defines SExpression, the data structure for guards, effects and computed values in Orbital programs. Examples in the header show arrays whose first item is an operator name, such as and, persist and render-ui. It is the root of the sexpr module in the schema module of orbital-core, and its children hold methods, walkers, conversions and JSON helpers.

SObject is a type alias for an IndexMap from a shared string to an SExpression, which keeps keys in authored order so lowering and code generation are deterministic. SExpression is an enum with six variants: Null, Bool, Number, String, Array and Object. The String, Array and Object variants hold a Shared pointer, a reference-counted handle, so a node stays small and equal lists in one program can be one allocation. Null is the default through the default attribute.

```mermaid
flowchart LR
A[SExpression] --> B[Null Bool Number]
A --> C[String]
A --> D[Array]
A --> E[Object]
E --> F[SObject]
```

## Serializing with shared definitions
Lines: 46-85

The Serialize impl writes plain JSON for primitives. For an array or object it finds the pointer address and whether the node is shared, and asks decide, from the def_refs module, how to write it. Plain nodes are written through a local helper struct Body, which implements Serialize itself with collect_seq or collect_map. A repeated node after its first writing becomes an object with a def key and an id, and the first writing becomes an object with the id and the value. Defining a struct and its impl inside a function keeps the helper private to that function.

## Deserializing by visitor
Lines: 87-194

The comment says the derived untagged form buffers every node and retries each variant, making parsing a guard cost more than evaluating it. So Deserialize is written by hand with a Visitor, the serde trait that gets one callback for each kind of input. The impl runs inside crate::intern::scope and calls deserialize_any with SExpressionVisitor.

InternedKey is a small wrapper that reads an object key through the interner, so equal keys share memory. SExpressionVisitor implements visit_unit, visit_none, visit_some, visit_bool, visit_i64, visit_u64, visit_f64, visit_str and visit_string. Integers become Number values as f64. visit_seq reads items into a Vec with a capacity capped by the size hint, then interns the list. visit_map reads the first key; if it is the def marker, the object is a shared definition or a reference, and the code reads the id and either looks it up or reads the value and defines it. Otherwise it reads the remaining entries into an SObject. Errors are produced with the custom constructor.

## Rewrite helpers and child modules
Lines: 196-232

RewriteVisit is a Copy enum, Descend or Keep, which tells a rewrite what to do with a node it enters. RewriteFrame is a private enum for an explicit stack, which avoids recursion on deep trees. The file declares the child modules methods, walk, convert and json, imports walk with a glob, and defines strip_literal_list_marker, which removes a leading list marker from an array and returns a sub-slice otherwise unchanged.

The module re-exports json_value_leaves and json_value_leaves_mut from json, and several walker types from walk, such as ValueWalk and ValueSlot. A test module is included under the test configuration.

How the crate uses it: the schema module re-exports SExpression and these helpers. The lolo crate lowers into it, the compiler walks it, and the evaluator reads guards and effects from it.
