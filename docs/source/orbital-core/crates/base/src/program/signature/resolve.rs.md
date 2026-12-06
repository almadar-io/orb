## What this file is for
Lines: 1-10
This file holds one public function, resolve, in the signature module of the base crate. An operator signature declares its types as OperatorTypeRef values that can mention type variables. Given the CallBindings collected from one call, resolve returns the concrete OirType the declared type stands for, or None when the call does not determine it. The function returns Option, so undetermined is an ordinary result and not an error.

The body is one large match on the OperatorTypeRef. A Primitive goes to concrete, defined in the records file. A Tagged value carries a kind, imported under the short alias K by a use declaration inside the function, and a second match handles each kind. The question mark operator appears throughout: on an Option it returns None early from the whole function, which keeps the code flat.

```mermaid
flowchart LR
A[resolve] --> B[Primitive]
A --> C[Tagged kinds]
C --> D[CallBindings]
```

## Unions, arrays, tuples and maps
Lines: 11-83
For a Union, the code filters out literal null members with a closure, notes whether any were removed as nullable, resolves each remaining member, and removes duplicates. One distinct type collapses to itself, several become an OirType::Union, and a nullable union is wrapped by OirType::optional. The iterator is cloned to peek at the rest, which works because the filter iterator is Clone.

An Array whose item is a variable marked each looks the variable up in b.vars. If all bound types agree, checked through b.agrees, the result is an array of their join from unify_structs, defined elsewhere; otherwise the items become a Tuple. A Tuple resolves every item and collects into Option of Vec, so one missing item makes the whole result None. A Map normally resolves its key and value, but when the value variable is bound to a record, or to values that disagree, it yields a Struct instead, the kind of record a map of mixed values really is.

## Objects and variables
Lines: 84-114
An Object kind sorts its field names so output is deterministic, resolves each field type, and marks fields listed in optional as not required and wrapped in Optional. The resulting fields are collected into a Struct. Sorting before building shows how a HashMap's unordered keys are made stable.

A Var first checks the voided set, then reads the last bound type with b.last, cloned because the bindings are only borrowed. If the name is in the nullable set and the type is not already Optional, the type is made optional. The matches! macro is used to test an enum variant without a full match.

## Field, pick, omit and merge
Lines: 115-328
FieldOf reads a field of a bound record. When no literal key is known, it handles a Map, an Array, and a closed Struct by joining member types, marking the result optional unless a default answers the missing key. When a key is known, walk_path_in, defined elsewhere, returns a Path enum that is matched as Found, Missing, Impossible or Opaque; Missing falls back to the declared default.

PickOf and OmitOf share one arm. The pick flag is computed with matches! and a filter keeps or drops fields by whether keys contains the name. Without written keys an omit keeps every field but not required.

MergeOf merges several records. Maps merge into one map when key and value types agree, and a record among them contributes its fields. Otherwise records merge field by field, later fields replacing earlier ones, with typed additional members joined through join_struct_member_types. The mutable iterator iter_mut and a mutable binding to the slot let the code rewrite a field in place.

```mermaid
flowchart LR
A[FieldOf] --> D[walk_path_in]
B[PickOf OmitOf] --> E[Struct]
C[MergeOf] --> E
```

## Remaining kinds and how the crate uses it
Lines: 329-361
Shape resolves the bound shape name through nominal_type or checkable, else a TypeRef. ChildrenOf calls children_of with several bound values. Sexpr is an SExpr. A Literal takes its type from the serde_json value: strings, integers by exact_int, other numbers, booleans. The last arm lists kinds with no concrete type: Record, Fn, Entity, EntityRef, EventKey, UiSlot, PatternType, Binding and KeyOf. The match has no wildcard, so adding a kind forces the author to decide here.

The rest of the signature module calls resolve to compute the result type of an operator call, and type checking of arguments relies on the same bindings.
