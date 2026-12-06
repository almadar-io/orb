## What this file is for
Lines: 1-93
This file defines the expression type of the OIR, the intermediate representation. An expression is the parsed form of a lolo guard or effect value, such as a comparison, a binding read or a function call. It sits in the ir module of the base crate and is used by guards, effects, patterns and ticks.

OirFields is a type alias for an IndexMap from string to OirExpr, which keeps authored order for deterministic output. OirExpr is an enum with serde attributes: tag equal to type makes the JSON an object with a type key, and rename_all camelCase names the variants. The variants fall into groups: literals Null, Bool, Number, String, Array and Object; Binding; operations BinaryOp, UnaryOp, Conditional and Call; collection operations Map, Filter and Reduce; Lambda; and Effect. Recursive variants hold Box of OirExpr, because an enum cannot contain itself directly; a Box puts the child on the heap so the type has a known size. Effect holds a boxed OirEffect from the effects file.

```mermaid
classDiagram
OirExpr <|-- Literals
OirExpr <|-- BinaryOp
OirExpr <|-- Conditional
OirExpr <|-- Lambda
OirExpr <|-- Effect
OirExpr --> OirBinding : Binding
```

## Lowering back to an S-expression
Lines: 95-273
The impl block begins with an allow attribute for a clippy lint, because add, sub and not are builder helpers and not operator trait methods. The simple constructors null, bool, number, string, array and object come first.

to_sexpression converts an OirExpr back to the canonical SExpression, the inverse of the resolve lowering. The doc comment explains why: the single evaluator works on SExpression, so a guard in OIR is evaluated by converting it, and no consumer needs a second walker. It builds a local closure, arr, that makes an array with a head string followed by parts. The match returns an Option because an Effect has no guard form and the function returns None for it. Inside the arms, the question mark operator on an Option returns None as soon as any child is None.

The comment on BinaryOp explains a safety reason: the spellings and, or, str/concat and not are used instead of the raw symbols, because the JavaScript evaluator treats an unknown head as truthy and returns the array unchanged, which turned a read policy into one that admitted every row. Emitting spellings both evaluators implement avoids that fail-open case. Map, Filter and Reduce are turned into array/map, array/filter and array/reduce calls with fn lambdas.

## Constructors and predicates
Lines: 275-464
Binding constructors, entity_binding, payload_binding and state_binding, create Binding variants with the matching root. Binary constructors eq, ne, and, or, lt, gt, add and sub box the two operands. Unary, conditional, call, lambda, map, filter and effect constructors follow. Call and map take impl Into of String. is_literal, is_binding and is_effect use the matches macro with or patterns, and as_effect returns an Option reference by matching.

## Walking, placement and function calls
Lines: 466-619
collect_bindings builds a vector and calls collect_bindings_recursive. runs_server_effect asks whether the tree runs an effect whose site is the server. It is fold aware: for a Conditional, a branch with a statically false condition is skipped, using is_statically_false, which converts to an SExpression and asks it. runs_browser_data_effect asks whether the tree runs a data effect that the residence moves from the server to the browser store. Both use any over child_exprs and recurse. The Residence type and effect_runs_on are defined in the runs_on module.

calls_function is an exhaustive match that asks whether the tree calls a function by name, descending into effects through child_exprs. child_exprs on OirExpr returns direct children as references and delegates for effects, and the comment says the exhaustive match forces a new variant to declare its children.

## Bindings
Lines: 621-826
collect_bindings_recursive walks the tree pushing bindings, with a lifetime a on the references so no clone is needed. The Lambda arm collects bindings from the body because a lambda closes over outer bindings, and a comment says a payload read inside an array map would otherwise be missed. OirBinding is a struct with a root and a path, with new, entity and payload constructors.

OirBinding parse reads a string like at-entity dot name. It returns None unless the string starts with an at sign. A trait reference is special: the name after trait becomes the root variant and only the optional slot is the path. The single-word sigils pages, currentTheme and locale are root-only, and a dotted pages form is not the sigil. Other roots come from a match on the first part, with other words becoming Local. The Display implementation writes the binding back, using the same special cases. The write macro writes into the formatter, and unreachable marks an arm that cannot happen because trait roots were handled earlier.

## Binding roots and operators
Lines: 828-900
OirBindingRoot is an enum with one variant per sigil, each documented: Entity, Payload, State, Config, User, Pages, CurrentTheme, Locale, Event, PrevEvents, PrevStates, FromState, ToState, Trait with a name and Local with a name. The doc for User notes the retired alias. Trait is a client-only binding that the compiler preserves through the OIR. OirBinaryOp starts here as a Copy enum with arithmetic, comparison, logical and string concatenation variants, serialized in lowercase.

## Binary operator helpers
Lines: 901-943
OirBinaryOp symbol returns the operator text with a match, and is_comparison, is_logical and is_arithmetic use the matches macro with or patterns. These symbols are the ones that to_sexpression remaps for and, or and concat.

## Unary operators
Lines: 945-961
OirUnaryOp is a Copy enum with Not and Neg, and a symbol method that returns the bang and minus text. The to_sexpression method remaps the bang to the word not.

## Tests and how the crate uses it
Lines: 963-1117
The tests check parsing and printing of bindings, including the trait forms with and without a slot, a bare trait falling back to Local so that the validator can report a missing name, and a full round trip. They check the constructors, collect_bindings, and a key safety test: lowered heads are all operators the JavaScript evaluator implements. The test walks the S-expression with a nested recursive function and asserts that none of the four raw symbols appear.

The effects walk, the embedded traits, the shells and the validator use OirExpr and OirBinding throughout; they are defined in sibling modules and other crates.
