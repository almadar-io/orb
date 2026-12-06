## What this file is for
Lines: 1-160
This is the unit test module for the SExpression type, the tree that holds guards, effects and render nodes in an Orbital program. It sits next to methods.rs and walk.rs in the sexpr module and uses a glob import of the parent to reach the type and its helpers. Test functions carry the test attribute and are compiled only for cargo test.

The first group tests try_rewrite, the non-recursive rewrite. A small helper, rewrite_input, turns a serde_json value into an SExpression. One test records the order in which the enter closure sees nodes, proving that rewriting is pre-order for enter, bottom-up for exit, that a node answered with Keep never has its children entered, and that object values are visited in key order. Another test shows that the first error in walk order is the one returned, using a Result with a plain f64 error.

The deep tree test builds a list nested one hundred thousand levels, then rewrites it on a thread with a 256 KiB stack. That passes only because the rewrite uses an explicit heap stack. The test deliberately leaks the trees with std::mem::forget, since comparing or dropping a tree that deep would itself recurse. This shows how to run code under a small stack with the thread Builder.

Further tests check the sharing rule: an unchanged rewrite returns the same node (checked by same_node), a change to one leaf rebuilds only the path to it and keeps sibling subtrees shared, and unshared gives every list and object its own allocation. any_string is tested to see strings but not object keys. Then come JSON reading tests: every variant is read, integers become numbers, a written tree reads back equal, and malformed JSON is an error rather than a null.

```mermaid
flowchart LR
A[from_json_value] --> B[SExpression]
B --> C[try_rewrite]
B --> D[unshared]
C --> E[same_node checks]
```

## Parsing and shape accessors
Lines: 161-317
These tests parse small real programs from JSON text and check the accessors. test_parse_guard checks is_call, operator, arguments, is_binding and binding_path on an and guard. test_parse_effect reads a render-ui effect whose last argument is an object. test_parse_persist_effect reads a persist call.

The mapped_children tests cover as_mapped_children. They accept a single-parameter fn and the grouped parameter form, and reject near-misses: a plain object, a bare trait string, array/filter, a map without a lambda, and a map whose last argument is an object. The loop over a fixed array of raw string literals is a compact way to run many negative cases in one test.

The canonical JSON tests build the same object many times, because HashMap order varies per process, and check that to_canonical_json yields identical bytes with sorted keys. The nested array test checks that scalars and nulls round trip.

## The value walk tests
Lines: 318-555
test_lookup is a stand-in for the operator registry, which lives downstream of this crate. It maps operator names to an OperatorReturn with a semantics string and a returns_function flag. WALK is a const ValueWalk that borrows the lookup function as a trait object reference. leaf_strings turns the resulting leaves into canonical JSON strings so the tests can compare plain text.

The tests then go through each provenance kind: plain and undeclared operators are opaque leaves; branch-union takes every branch but never the condition; identity-of-arg sees through filter, slice and sort; union-of-args covers all arguments or only the listed ones and goes opaque when a listed argument is missing; passthrough_arg follows only identity kinds; last-of-args and let give the body; lambda-result yields the lambda body leaves.

Other tests show that an undeclared operator stays opaque even around a declared one, and that dead branches are skipped only when skip_dead_branches is true. value_leaves_mut is tested by rewriting each leaf string in place. The json_value_leaves and json_value_leaves_mut functions are the same walk over plain serde_json values; they are defined elsewhere in the crate.

```mermaid
flowchart LR
A[test_lookup] --> B[WALK]
B --> C[value_leaves]
B --> D[passthrough_arg]
B --> E[value_leaves_mut]
```

## Static truth and entity reads
Lines: 556-731
The static truth tests check that is_statically_true is the dual of is_statically_false. Two small helpers, eq and lit, build comparison calls and string literals. Tests cover literals, comparisons of two literals, or, and, not, and the rule that a binding is undecidable and so neither true nor false. A separate test pins validate/required over a literal to the evaluator's answer: null and the empty string are missing, zero and false are present.

Many one-line tests follow, one per literal kind: false, empty string, null, zero, empty object, empty array literal, and a binding string. Control tests, named with a control prefix, confirm the negative direction so a rule cannot pass by being always true.

The entity read tests use a helper that collects reads into a HashSet and sorts them. They check that the target of set is a write and not a read, that reads inside the value count, that render bindings count by their root field even with a path or index, and that payload and config bindings are ignored.

## Size, interning and sharing
Lines: 732-979
The tail of the file tests memory design. One test asserts that SExpression is 16 bytes with size_of, because lists and objects are shared handles. Another confirms an object keeps its plain JSON wire form.

The interning tests rely on crate::intern, defined elsewhere, which holds a table during a read. Equal strings and object keys in one read share one allocation, checked by Shared::ptr_eq. The table does not outlive the read, a nested read joins the outer table through scope, and separate reads do not share. Object keys answer str lookups. A program round trip test includes three resolved fixture programs with include_str, a macro that embeds file text at compile time, and shows serialize after parse is a fixed point.

An ignored measurement test, marked with an ignore attribute and a reason string, prints the interning hit rate for a program named by an environment variable. Finally, identical subtrees in one read share one node, nodes that differ in order, a bit or a child stay apart, and writing through one holder of a shared node leaves the other untouched. This is copy-on-write: mutating a Shared value clones it when it is held in more than one place.

Other parts of the crate do not call this file. It is test-only code that pins the behavior of methods.rs, walk.rs and the intern module.
