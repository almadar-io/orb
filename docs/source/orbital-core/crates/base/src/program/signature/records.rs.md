## What this file is for
Lines: 1-37
This module belongs to the signature module of the base crate's program code. It holds the helpers that turn the type names an operator signature declares into concrete types, and that describe the record shapes the installed language declares for its own values. It starts with use super::star, a glob import that pulls in everything the parent module imported, so OperatorTypeRef, OirType, OirField and CallBindings are all defined elsewhere.

The first function, checks, takes a reference to an OperatorTypeRef and returns a bool. It is an enum and match: a Primitive is checkable when checkable finds a type for its name, a Tagged union checks when any member does, and the structural kinds such as Array, Tuple, Map, Object, Record, Var, KeyOf and Shape always check. Binding and Sexpr check only when their optional inner shape does, using Option::as_deref and is_some_and. Kinds such as Literal, Fn and Entity do not. The function is pub(super), which means visible only to the parent module and its children.

```mermaid
flowchart LR
A[checks] --> B[checkable]
A --> C[Tagged kinds]
D[concrete] --> E[NumWidth]
```

## Names to concrete types
Lines: 38-80
concrete_type is the one public function here and simply forwards to concrete. concrete maps a declared name to an OirType with a match on string slices. number, int, string, boolean, date, datetime and instant map to primitive variants, and bytes, callkey, messagekey, sexpr, trait, orbital and behavior map to language-level variants. The name void returns None directly from inside the match arm, which shows that return can exit the function from within an expression that builds the Some.

Any other name falls to the catch-all arm, which asks NumWidth::from_name, defined in the num_width module elsewhere, whether it is a sized numeric name. If so the width supplies its type, and if not the name becomes a nominal TypeRef holding an owned String. The whole match is wrapped in Some, so the return type Option carries the absence of void.

checkable is the narrower sibling. It lists only the primitives and numeric widths, because every other declared name is nominal and is not checked. Option::map turns a found width into its type.

## Optionals and uninformative types
Lines: 82-98
unwrap_optional takes a reference to an OirType and returns a reference with the same lifetime, elided by the compiler. It is recursive: an Optional wrapper is peeled by calling itself on the inner type, and anything else is returned unchanged. Because it borrows rather than clones, no allocation happens.

is_uninformative uses it and asks type_compat, defined elsewhere, whether the result belongs to the json family. Such a type tells the checker nothing useful.

The private enum Record carries a lifetime parameter t. Its variants are Fields, a borrowed slice of OirField, Uniform, a borrowed key and value type pair, and Opaque, a record whose shape is unknown. Holding references with a lifetime lets a Record view into a type without copying it.

```mermaid
classDiagram
Record <|-- Fields
Record <|-- Uniform
Record <|-- Opaque
```

## Language values and record_of
Lines: 100-152
language_value_name maps the Orbital, Trait and Behavior types to the names OrbitalValue, TraitValue and BehaviorRef, returning a static string slice or None. language_value uses it with and_then to ask program_types::program_type, defined in the language module, for the declared record, and falls back to the type itself with unwrap_or. language_record returns a Record with static lifetime: Fields when the language declares a Struct under that name, otherwise Opaque.

record_of is the largest function. It takes a type and the CallBindings and returns Option of Record. After unwrapping optionals it matches on the type. A Struct gives Fields and a Map gives Uniform. Language values go through language_record. A Union is a record only when every variant is, and then it is Opaque. A TypeRef or Reference whose name is in the bindings named_types is tested through type_compat::sub_with_named against an empty Struct, using a closure that looks the name up; the match guard on the arm decides when the arm applies. Row, other TypeRef, File and other Reference are Opaque, and everything else is None.

## How the crate uses it
Lines: 152-152
The sibling files of the signature module call these helpers: resolve.rs uses concrete and checkable to turn declared names into types, and the argument checking code uses checks, record_of and is_uninformative to decide what can be verified. concrete_type is the only item exposed beyond the module.
