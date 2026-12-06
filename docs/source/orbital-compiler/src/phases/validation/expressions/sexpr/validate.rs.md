## What this file is for
Lines: 1-17
This file holds the traversal and entry points for checking S-expressions, the nested array programs that guards and effects are written in. It sits in the sexpr folder of the compiler's validation phase. The mod file re-exports validate_all_sexprs, validate_sexpr, validate_trait_sexprs and SExprContext from here, plus the crate-visible render_sexpr_brief.

It uses the arity lookup and the operator queries from its sibling modules, and the shared ValidationContext, ValidationError, ValidationResult and ErrorCode types from the validation phase above.

SExprContext is a small enum with three variants: Guard, Effect and TickEffect. It derives Debug, Clone, Copy, PartialEq and Eq. Copy means the value is duplicated on assignment instead of moved, which is fine for a field-less enum, and PartialEq lets the code compare contexts with the equals operator.

```mermaid
flowchart LR
A[validate_all_sexprs] --> B[validate_trait_sexprs]
A --> C[validate_field_default_sexprs]
B --> D[validate_sexpr]
C --> D
D --> E[validate_sexpr_with_locals]
```

## Schema and trait walkers
Lines: 19-165
validate_all_sexprs takes the schema and a mutable ValidationContext. It walks every inline trait from inline_traits, in the validation module above, and merges each trait's result into the context. Then it walks the entity fields of every orbital: a match on EntityRef covers Inline, Extends and Reference, and the Reference case yields None. For each field it calls validate_field_default_sexprs with a path built by format. The mutable borrow of the context is explicit, so only one function modifies it at a time.

validate_field_default_sexprs checks the default or derived expression of a field as an Effect-context expression, and recurses into array items and object properties. Plain literal defaults pass.

validate_trait_sexprs walks a trait. For each transition it checks the guard in Guard context and each effect in Effect context. For ticks it uses TickEffect. It also checks the holds proposition of each state and the ensures list of each transition as guards, using iter().flatten() over an optional list. Every path string, such as stateMachine.transitions[2].guard, is made by format so errors point at an exact place.

## The call-versus-data decision
Lines: 167-206
has_nested_call_arg tells whether any argument is itself an array headed by a known operator or a namespaced name. It uses any and a match with a guard inside matches!.

validate_sexpr is the simple public entry, which delegates to validate_sexpr_with_locals with an empty set of lambda locals. shadowed_binding_root checks whether a let name or fn parameter equals a binding root such as entity or payload, by reading binding_context_rules from the embedded table. bool::then turns the condition into an Option, and the resulting error uses the BindingRootShadowed code with the suggestion to rename the local.

## The recursive validator
Lines: 208-345
validate_sexpr_with_locals is the heart of the file. It matches on the expression. A nonempty array is first classified as a call or data. A call is an array whose first element is a string that is a known operator, contains a slash, is the special word concat so it hits the unknown-operator error, or has a namespace hit together with a nested call argument. The long comment explains the false positive the last condition avoids: a literal enum list written like email sms push would otherwise look like a namespace-dropped call.

For a call, the function handles two special forms first. A fn form with three items extends a cloned set of lambda locals with its parameter names, after checking each name for shadowing, and validates its body with the extended set. A let form with three items does the same sequentially: each binding's value is validated with the locals before it, then the name is inserted, so a self-reference still errors. The object form of let credits all names first. Each branch returns early with the result.

## Guard, arity and lambda position checks
Lines: 345-452
For other calls the function checks that an effect operator is not used in Guard context and adds SExprEffectInGuard if so. It then checks arity with get_arity_rule: fewer arguments than the minimum or more than the maximum adds SExprArityMismatch, and both messages include render_sexpr_brief of the call. For too many arguments the suggestion comes from infix_in_args_suggestion, falling back with unwrap_or_else to a generic remove-the-extras text.

Next, for an operator that declares a lambdaArgPosition in the table, a fn form in any other argument position adds SExprLambdaArgPosition, which catches calls like array/reduce with the lambda before the initial value. Finally every argument is validated recursively with a path extended by the argument index. The data-array branch only recurses into nested arrays and objects, and the object and empty-array branches recurse into their values.

```mermaid
stateDiagram-v2
[*] --> Classify : array
Classify --> Data : not a call
Classify --> Special : fn or let
Classify --> Checks : other call
Checks --> Recurse : guard arity lambda
Special --> Recurse
Data --> Recurse
Recurse --> [*]
```

## Rendering and the infix hint
Lines: 504-551
render_sexpr_brief prints an expression for diagnostics: atoms in full, nested calls elided to the head followed by an ellipsis, and objects as braces. It returns a String and calls itself for nested elements, which is plain recursion over the enum.

infix_in_args_suggestion looks for an infix token such as a comparison or arithmetic sign inside an argument list, skipping the first position because the rewrite needs a left side. It uses find_map over enumerated arguments, a constant array of twelve tokens, and the question mark to return None when nothing is found. It then builds the prefix rewrite from the pieces on both sides, so the author sees the call written correctly.

## Tests
Lines: 553-861
The tests build small programs. One checks that ensures and holds propositions are treated as guards, so an effect in them is an error. Another checks that let or fn names that equal binding roots are refused with a control for ordinary names. Others check a valid guard, an effect in a guard, arity mismatches in both directions, reduce and map lambdas in the wrong slot, the legacy raw body reducer not being flagged, message text that renders the offending call, the infix suggestion and the generic suggestion, entity bindings and math operators.

## How the crate uses it
Lines: 861-861
The validation phase calls validate_all_sexprs from its comprehensive pass with a mutable context, and other validators call validate_sexpr or validate_trait_sexprs on slices of a program. render_sexpr_brief is shared crate-wide for messages that quote a call.
