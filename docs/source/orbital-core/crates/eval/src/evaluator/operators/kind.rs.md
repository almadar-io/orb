## What this file is for
Lines: 1-15
This file is the static dispatch table of the evaluator. It defines OperatorKind, an enum with one variant per operator, and an evaluate method that is a match calling the right operator struct. The header explains that this replaced an earlier registry of boxed trait objects: each operator is now a zero sized struct, so dispatch needs no vtable and no heap allocation per lookup. The enum and its match arms are generated together by a macro from one list, so they cannot drift apart. The file sits in the operators module of the eval crate.

The imports bring in the Operator trait from the parent, the BindingContext type, every operator struct through a glob import of the operators module, and SExpression from the base crate. The glob import is why the long list later can name structs without paths.

## The TypePredicate enum
Lines: 16-61
TypePredicate is a small enum with five variants: String, Number, Boolean, Array and Object. The derive attribute gives it Debug, Clone, Copy, PartialEq and Eq, and Copy means it can be passed by value freely, as the methods do with self.

matches_value takes self and a reference to a Value and answers whether the value has that kind. It uses the matches macro on a tuple of the predicate and the value, with or patterns inside, so Number matches both the Number and Int variants of Value. matches_type does the same for a declared OirType from the type system, returning an Option: for many types it answers Some of a boolean by mapping the type to a kind, and for types such as Bytes it returns None through an early return, meaning the answer is unknown. The statement let kind = match ... lets some arms produce a value and others leave the function, which is allowed because return has the never type.

## The operator_kind macro
Lines: 62-116
operator_kind is a macro_rules macro whose input is a comma separated list of Variant arrow path entries. The repetition syntax dollar paren ... paren plus means one or more entries, and an optional trailing comma is allowed. It expands to three things.

First, the enum itself, with derive Debug, Clone and Copy, one variant per entry plus an extra variant BehaviorCompositionStubOp that carries a static string and stands for a compile time composition placeholder. Second, an inherent impl with three methods: evaluate, which matches on self and calls the struct's evaluate, apply_values, which does the same for operands already evaluated, and evaluation, which reports how the operator takes its operands according to rule EXEC-EVAL-3b. Each arm constructs the zero sized struct by its path and calls the method, which costs nothing.

An allow attribute silences a lint about enum variant names, since the variants deliberately mirror the struct names. The inline attribute asks the compiler to inline evaluate.

```mermaid
flowchart LR
A[Entry list] --> B[operator kind macro]
B --> C[OperatorKind enum]
B --> D[evaluate]
B --> E[apply values]
B --> F[evaluation]
```

## The list of operators
Lines: 117-483
The macro is invoked with several hundred entries, each written as a variant name arrow the same struct name. They are grouped loosely: arithmetic and logic, the array family, format, i18n, JSON, CSV and XML, objects, probability, strings, bit and bytes, memory, signals and kernel operators, hashing and cryptography, compression, time, validation, then the game operators in two waves, which include trigonometry, vectors, geometry, grid, animation, colour, easing, noise, paths, and the operating system path operators. Comments in the list mark the game waves.

A reader can see that the operators from the neighbouring files, such as ArrayMaxOp, BitXorOp, BytesAtOp, ColorContrastOp, EaseApplyOp, FormatNumberOp, GeoReflectOp, GridLineOp, I18nTOp, JsonParseOp, JwsVerifyOp and KernelApplyOp, all appear here. An operator that is not in this list cannot be dispatched, so adding an operator means adding one line here.

```mermaid
classDiagram
OperatorKind <|-- ArrayMaxOp
OperatorKind <|-- BitXorOp
OperatorKind <|-- JsonParseOp
OperatorKind <|-- JwsVerifyOp
OperatorKind <|-- 300 more variants
```

## Queries on the enum
Lines: 484-561
A second impl block adds query methods, each a match on self with a wildcard arm. type_predicate maps the five Validate type operators to a TypePredicate, so other code can ask whether an operator is a type check. raw_callback_params returns, for the array style operators such as map, filter, count, find, every, some and reduce, the parameter names a raw body callback is evaluated with, item and index or acc and item. The return type is an Option of a reference to a static slice of static strings, so the answer lives for the whole program and needs no allocation. The comment says the compiler lowers a raw body to a fn using these names, so both paths bind the same names.

draws_entropy lists the operators that draw random numbers, the probability family, the random operators, shuffle and the signing operators that use sealed entropy, and a comment notes that now and time operators read the dispatch's one stamp under rule EXEC-SEED-1 and do not count. callback_index_position says which callback parameter is the numeric index.

The rest of the crate uses OperatorKind as the answer to an operator lookup: the evaluator turns an operator name into an OperatorKind, then calls evaluate or apply_values on it. The lookup that produces the value is defined elsewhere in the operators module.
