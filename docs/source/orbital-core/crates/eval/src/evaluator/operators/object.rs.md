## What this file is for
Lines: 1-46
This file implements the object operators: entries, keys, values, get, has, set, merge, deepMerge, pick, omit, mapValues, mapKeys, filter, equals, clone, deepClone and fromEntries, plus the path builder. It sits in the operators module of the eval crate. Objects in this language are maps from string keys to Values, and every operator here returns a new object instead of changing its input.

PathOp builds a dotted path from its segments, as in the doc comment example that joins form values with a dynamic field id. It maps each argument to a String with a closure whose return type is written out, Result of String and OrbitalError, collects into one Result so the first error stops the collection, and joins with a dot.

key_path decides how a key operand is read. A literal string is a dotted path, where a backslash escapes a dot. A computed operand, such as a binding or a call, is one whole key, so the function escapes backslashes and dots in it. The comment explains why: the kernel cannot tell a Map from a record at run time, so the written form of the operand decides. written_literal is a pub(super) helper that checks whether an expression is a string literal not starting with an at sign, using the matches macro with an if guard.

## Entries, set and has
Lines: 47-158
ObjectEntriesOp is an owning operator: the owning_operator macro, defined elsewhere, adapts the OwningOperator trait so apply_owned receives a mutable slice and can take values out with mem::take. It consumes the map with into_iter and builds an array of key and value pairs.

ObjectSetOp implements Operator directly because it needs to know whether its key operand was written as a literal. Its evaluation method returns OperatorEvaluation::Site, and apply_values handles values already computed, asking site.literal(1) whether operand one was a literal. Both paths call set_at, which converts the key to a path, requires an object, and calls set_path on a value, answering Null if the path cannot be set. has_at accepts an Object or a Sealed value and calls get_path. ObjectHasOp uses with_operand from the parent module to borrow the first operand without cloning, then evaluates the key inside the closure.

found_at reads a key. When the key is a number and the object an array, it validates the index with whole_count from the array module and uses its text as the path, otherwise it uses key_path. It returns Result of Option of Value, with None meaning nothing is there. arity builds an ArityMismatch error by hand for the value entry point.

```mermaid
flowchart LR
A[key path] --> B[set at]
A --> C[has at]
A --> D[found at]
E[written literal] --> A
```

## Merge, pick and omit
Lines: 159-347
ObjectMergeOp builds a new ValueMap and inserts each argument's entries in order, so a later object wins. It uses into_iter on an owned map and mem::take on each argument, and refuses a non object with a kind error. ObjectFromEntriesOp requires an array of pairs; it destructures each pair with a slice pattern, let [key, value] = pair.as_slice() else, which returns an InvalidArgument error for any other length. ObjectDeepMergeOp defines a nested function deep_merge inside the method. It matches on a tuple of the existing value and the new value: two objects merge recursively, anything else replaces. Calling deep_clone patterns, (**base_obj).clone(), shows dereferencing through a shared pointer.

ObjectPickOp reads an array of key strings with collect into a Result of Vec, which stops at the first non string, and copies the chosen entries. ObjectOmitOp collects the keys into a HashSet from std::collections and filters the owned map with filter and collect, which collects an iterator of pairs back into a ValueMap.

## Higher order object operators
Lines: 348-464
record_of takes an owned Value and returns the shared map inside it, or a type mismatch. ObjectMapValuesOp reads the mapper lambda with bound_lambda from the array module, which returns an opaque callable, and values_mapped applies it to each value and key, with a closure bound of impl FnMut so the evaluate and apply_values paths can pass different callables. ObjectFilterOp uses the Callback type from the array module, which has a Site variant, and entries_kept applies it to each key and value and keeps entries where it answers true. ObjectMapKeysOp and keys_mapped transform keys, requiring text from the mapper. In each case the new map is built with value_map_with_capacity so it is allocated once.

## Equality, cloning and keys
Lines: 465-566
ObjectEqualsOp checks both operands are objects, using a loop over a two element array, and calls deep_equals imported from the util sibling. ObjectCloneOp returns the same shared map, since values are immutable and a shallow clone is only a new handle. ObjectDeepCloneOp has an inner function deep_clone with an exhaustive match over every Value variant, including Bytes, Lambda, Sealed and Blob. Because the match has no wildcard arm, adding a new Value variant elsewhere would make this fail to compile until it is handled. ObjectKeysOp collects the keys and ObjectValuesOp takes the owned map with into_inner and into_values.

## Get and the strict tests
Lines: 567-770
ObjectGetOp takes an object, a path and an optional default. The evaluate path borrows the object with with_operand, checks it is an object, array or sealed value with gettable, finds the value, and evaluates the default expression only when nothing was found. The apply_values path gets the default as a callable and runs site.invoke(2, vec) on demand, so the default is still lazy. A match with guards, Ok(None) if args.len() > 2, selects between the default and null.

The strict_tests module checks that a sealed record answers has and get by its declared fields, that a computed key with a dot reads one whole map key while a literal key is a dotted path and an escaped dot is one key, that a computed key is written whole by set, that a sealed record is not writable, that null objects are refused rather than read as empty, that merge and equals accept objects only, that a number path works only on an array, and that fromEntries demands pairs.

The operator kind enum in the sibling kind module lists these structs, and the registry in the parent module, defined elsewhere, maps the object names to them.
