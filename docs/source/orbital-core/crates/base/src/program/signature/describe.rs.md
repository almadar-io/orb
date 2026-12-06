## What this file is for
Lines: 1-52
describe.rs is the part of the signature checker that turns types into text. It sits in the signature module of the program code, and its glob import of super brings in the checker's types: OperatorTypeRef and its kind enum, Known, OirType, Actual, Mismatch and Mode. All are defined elsewhere.

expected_name gives the label of a formal parameter type. It matches OperatorTypeRef: a Primitive gives its name, and a Tagged kind is matched again. A Union collects member names, skipping a literal null member with a matches! pattern that includes a guard, removing duplicates with contains, and joins them with a bar. A Var with a bound uses the bound's name through recursion, an unbound Var uses its own name, Record is object, and any other kind asks kind_name.

kind_of describes a known actual value. It matches on an Option of Known: an optional type gets a question mark suffix, a plain type uses oir_type_kind, an empty list is array, an absent value is null, void is void, a record with nulls is object, and an unknown is null.

type_mismatch builds a Mismatch::Type from the two. It takes an Actual with a lifetime parameter, so the actual argument is borrowed.

```mermaid
flowchart LR
A[expected_name] --> C[type_mismatch]
B[kind_of] --> C
C --> D[Mismatch Type]
```

## Labels for findings
Lines: 53-114
type_label chooses between two styles by Mode. At run time, values carry no declared shape, so it gives only the kind. In Static and Proof modes it gives the full shape through describe_type, so two lists that differ only in their items read differently.

describe_type is the public function that prints a type the way a reader writes it. It returns an underscore for an absent slot. Otherwise it matches OirType: arrays and tuples print in brackets, optionals add a question mark, a struct prints fields with a question mark for optional ones and a star entry for additional properties, a map prints as Map key value, a union joins variant types with bars, a type reference and an enum use helpers from crate::type_compat, a field reference prints as field record value, and Integer and Sized print their names. The final catch-all arm binds other and falls back to oir_type_kind. The function recurses, which is natural for a recursive type.

## Undetermined results
Lines: 115-139
undetermined builds Mismatch::Undetermined from a reason. loose is used when a json or expression value sits where a type is declared: it says the value is uninformative and that the declared type needs an explicit as cast. Five constants hold the reason texts: NO_TYPE, IS_EXPRESSION, IS_JSON, NO_ELEMENT and EMPTY_LIST. why_uninformative returns a static str, using unwrap_optional from elsewhere, and chooses the expression text for an SExpr type and the json text otherwise.

The rest of the signature module, including bind.rs and mod.rs, calls these helpers when it reports why an argument does not fit an operator's declared signature. All items are pub(super) except describe_type, which is public.
