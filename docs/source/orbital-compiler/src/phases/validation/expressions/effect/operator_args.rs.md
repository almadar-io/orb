## What this file is for
Lines: 1-57
This file implements the validation rule behind ORB_X_OPERATOR_ARG_TYPE_MISMATCH. It rejects an operator call whose argument has a static type that contradicts the operator's declared signature, so the program fails before it can run. Both evaluators raise the same mismatch at run time, which makes this the first rung of defense.

It lives in the effect folder of the compiler's expression validation phase. The signature comes from orbital_core_base::signature, the one resolver the runtime check also uses, and the types of arguments come from the compiler's type_infer module, which turns an OirExpr into an OirType. This file only walks the program, calls that machinery and turns each finding into a message.

The public surface is two crate-visible functions. validate_operator_arg_types takes an SExpression, a path, maps of entity field types and payload field types, the BindingTypes and an optional schema. It forwards to validate_operator_arg_types_under with no guard. The second function also takes an optional guard expression, the condition under which the effects run. It builds an ExprReturnCtx, a plain struct of borrowed references, lowers the guard with lower_sexpr, and calls collect. A guard that fails to lower is dropped through ok, so a bad guard never breaks the walk.

```mermaid
flowchart LR
A[validate_operator_arg_types] --> B[under variant]
B --> C[collect]
C --> D[report]
D --> E[ValidationResult]
```

## Walking the program
Lines: 58-142
collect walks an SExpression tree, which is an enum with Object, Array, String and other variants. A match on the variant drives the walk. Objects recurse into their values. Arrays first merge the results of several sibling checks from other modules: required_field_from_missing_result, keyed_call, cast, fetch and option_since.

Then it looks at the head string of the call. A quote or quasiquote head returns at once, because a quoted body is syntax and not values. A fn head is a lambda: if its last item contains an effect, effect_in finds it and an EffectInLambda error is added with a suggestion, then the body is walked as a value. Any other head that is an effect or a value operator, while covered is false, is checked as one tree. The covered flag marks that an enclosing expression was already checked whole, so only an effect inside it starts a new check. This is a match arm with a guard, written name if condition.

Before reporting, the tree is rewritten by with_fetch_filter_rows and a scoped context is built when with_row_locals returns Some. The code uses lifetimes through ExprReturnCtx with an anonymous lifetime, and it threads one mutable ValidationResult through the recursion as an exclusive borrow.

## Helper functions
Lines: 144-277
required_field_from_missing_result handles a set of an entity field that is required when the value can be missing. It uses a tuple pattern in a let-else to pull the head, the target and the value out of the slice, strips the @entity. prefix, checks the field metadata with is_some_and, lowers the value and asks type_infer::missing_failable_result. A hit becomes an OperatorNullOperand error.

effect_in returns an Option of String naming the first effect in a lambda body. It uses find_map to short-circuit and skips nested fn and quote forms, which report on their own.

with_fetch_filter_rows rewrites each object/get of the whole @entity inside a fetch filter into a local row variable named fetch-row-N, because in that filter the entity is the candidate row of the fetched entity. It contains an inner function row_reads and collects the row types into a mutable vector passed by reference. with_row_locals clones the binding types and extends their locals, returning None when there is nothing to add. The question mark operator on ctx.types returns early on None.

## Reporting mismatches
Lines: 279-409
report lowers the expression to OirExpr, calls check_oir_expr_under and loops over the findings. Each finding carries a Mismatch enum from the signature module. The function tests the variants one by one with if let: Undetermined, MaybeAbsent, NullOperand, MissingResult and NoField each produce a dedicated ErrorCode, message and suggestion and then continue. The call text has the row names replaced by @entity through a fold over the rows.

The remaining variants, Type and Conflict, go through one match that yields a message and suggestion pair. Match guards separate and or or, optional comparisons, the non-negative whole number case and the general case. The other variants are listed with continue so the match is exhaustive. Exhaustiveness checking is how Rust makes the compiler enforce that every enum case is handled.

```mermaid
stateDiagram-v2
[*] --> Found : check_oir_expr_under
Found --> Undetermined : no type
Found --> NullOperand : may be null
Found --> TypeError : Type or Conflict
Undetermined --> [*] : add_error
NullOperand --> [*] : add_error
TypeError --> [*] : add_error
```

## Test fixtures and basic cases
Lines: 411-900
The tests module is compiled only under cfg(test). It starts with helpers: no_types builds an empty BindingTypes, field builds a one-entry map of EntityFieldMeta, parse reads JSON into an SExpression, and mismatches runs the validator and keeps only messages for two error codes through filter, map and collect.

The first tests check that a number field passed to str/upper is refused, that declared types pass, that a string literal in arithmetic fails, that a later argument of a variadic names its own position, and that an inferred call result is checked. Others cover i18n message keys, objects as argument values, and the os/spawn call whose closed shape argument is checked field by field, including missing and unknown fields and a null inside a map literal.

More tests show that unknowable arguments never reject, that dates are text for arithmetic, that an empty list takes its type from its use site, and that undetermined values are named in the message. Further cases check that an effect is void and not undetermined, that bindings like @now, @state and @event are typed, and that a declared ISO literal knob is a point in time. Many tests include control cases, the same shape with the one change that must pass, which is a testing habit that proves a check is not too broad.

## Typed bindings in tests
Lines: 901-1400
This part of the tests covers how bindings carry types. with_payload builds BindingTypes with declared payload fields. Tests show a declared payload field has its full type, and that the viewer record and config knobs keep their declared types. They also show that an optional viewer member is a possibly missing operand while the id is guaranteed, and that the anonymous viewer id is a string with an optional role.

Further tests check a config list that carries its declared type through config_field_carried_type from the resolve phase, a union knob read at an os/tcp-connect target, a sequential let over an entity list, a callback that receives an index typed as a number, and branches that a literal condition rules out never being typed. The and and or operands that a decided operand never evaluates are skipped, while operands before an undecided one are checked.

A reference to a row is read through its entity using a small OrbitalSchema built from JSON. The same section begins the fetch filter tests that use a helper effect_findings, which builds a whole program and runs validate_comprehensive_without_services.

```mermaid
flowchart LR
A[with_payload] --> B[BindingTypes]
C[effect_findings] --> D[full program]
D --> E[validate_comprehensive]
B --> F[validate_operator_arg_types]
```

## Lambdas, lets and record reads
Lines: 1401-1900
Next come tests for pattern prop lambda bodies, which must be type checked, and for fetch filters that read the row of the fetched entity while @entity.field still reads the issuing trait. A set value that reads a row field is checked like a guard, including through a map of rows. Object literals are exactly the record they write, and the delivery payload is typed by the event that triggers the transition.

The empty list is typed and refined by a fold: an accumulator that starts as an empty list takes the type of the list its body builds. Callback index binding, item and index binding for the body, the payload of earlier deliveries, a dead branch that still types the empty list, and a let binding that sees earlier bindings are each tested with a positive case and a control.

Two helper functions, required and all_codes, appear here, and the tests for a parsed time as a declared union narrowed by a null test show how flow typing works: after a null comparison the optional type is narrowed in the other branch.

## Lists, effects in lambdas, and records
Lines: 1901-2300
Tests here show that an error already reported by an inner call is not reported again by the enclosing call, that any and union positions stay permissive, that syntax positions such as fn parameters and let names are not values, and that a lambda body is checked. A data array whose head is not an operator is data, and a retired alias is data too.

Helpers shaped and tags build entity field maps from OirType values. Tests show that an element of another type appended to a list is an error, that lists of op tuples of unlike widths join into one list, and that lists of unlike scalars do not. The EffectInLambda rule is tested with an effects_in_lambdas helper, with controls for pure lambdas, effects outside lambdas and quoted programs.

Type variable sharing is tested too: two operands of one type variable must share a type, polymorphic results are seen through by the enclosing call, and lambda parameters take the element type of the list they walk. Key reads on records, effects nested in value expressions and defaults that make an undeclared field a legitimate optional read finish this stretch. A helper with_types supplies a schema with declared types Point, Row and Rows, used by tests that json/parse can name a declared type, a dictionary or a list alias.

## Optional operands and null checks
Lines: 2301-2628
A nested module ordering_optional_operand holds helpers entity, findings and null_findings and tests for two error codes: OrderingOptionalOperand and OperatorNullOperand. A null test on a let local narrows it, a divisor that can be missing makes the result missing, and a required, defaulted, guarded or tolerant operand is fine. A missing read inside a nested emit payload record is flagged once.

For ordering operators, an optional field is an error, while required or defaulted fields and equality are fine. Presence guards such as validate/required, a null comparison, not and an if or when narrow the operand, and guards that do not cover the operand do not. An optional payload field is checked like an entity field, a null test on an event optional payload field is a valid operand, and a local bound to an optional field stays optional.

## Census tool and how the crate uses it
Lines: 2629-2919
The last module, k2_census, is a measurement tool and not a rule. It declares a Row struct with derive Default, Clone and Copy and a Tally alias over a BTreeMap. markable, count and walk count, per operator, how many argument positions the static inference proves, using ProvenKey and proven_calls_under from type_infer. census_schema walks every inline trait in a schema, builds TraitScopes and runs the walk over transition guards, effects and ticks, once with untrusted payloads and once with typed ones.

The single test k2_census_provable_argument_positions is marked ignore, so it runs only when asked, and reads K2_CENSUS_FILES and K2_CENSUS_OUT from the environment, resolves each file through the loader, and writes a JSON report.

Outside the tests, the rest of the crate uses this file through validate_operator_arg_types and validate_operator_arg_types_under. The sibling effect modules, defined elsewhere, call them for guards and effects, and the shared types BindingTypes, EntityFieldMeta and ExprReturnCtx are defined in the set module next to this one.

```mermaid
sequenceDiagram
participant T as Census test
participant W as walk
participant P as proven_calls_under
T->>W: each guard and effect
W->>P: lowered call
P->>W: proven positions
W->>T: tally per operator
```
