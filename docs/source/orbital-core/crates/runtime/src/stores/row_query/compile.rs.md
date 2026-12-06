## What this file is for
Lines: 1-8
This file compiles a fetch filter or an at-read policy, written as an S-expression, into a RowPredicate that a store can run. If the expression cannot be compiled, the kernel runs it through the interpreter instead. It is a child of row_query, imports the parent with a glob, and also pulls in SExpression, the Evaluator and recognized_call_head from the eval crate.

## NotExpressible and roles
Lines: 10-54
NotExpressible is an enum that says why an expression is not a predicate: Operator has no predicate form, Shape is a form of an expressible operator the compiler does not map, Binding is a binding that does not resolve, and NullSemantics means the evaluator and a predicate would read a missing value differently. The reason method gives the fallback reason word, and a Display impl writes a message for each variant with a match. PredicateRole is Policy or Filter: a policy that cannot be specialised hides every row, while a filter is interpreted.

## Internal failure and term types
Lines: 56-133
Fail is a private enum with Not, wrapping a NotExpressible, and Unresolved, for a binding with no value. Term is Field or Const. shape builds a Fail from a message. row_path_free refuses names with dots or brackets, because a row path is not a flat field. as_field_in finds the row field a value names: a string starting with the entity prefix, or an object/get call on the entity, where a binding naming the field is resolved through the context. same_scalar_kind and scalar_const test and restrict values to scalars.

```mermaid
flowchart LR
A[Value] --> B[as_field_in]
A --> C[term]
C --> D[Field]
C --> E[Const]
C --> F[Fail]
```

## Terms and lists
Lines: 135-207
term turns a value into a field or a constant, resolving bindings through the context, and fails with Unresolved when a binding has no value. reads_row recursively checks whether a value touches the row. evaluated_list handles a list written as a call: it checks the head with recognized_call_head, refuses lists that read the row, evaluates once against the step with a fresh Evaluator, and requires an array of scalars. list_of resolves a literal list or a binding into scalar constants, collecting an iterator of Results into one Result.

## Null semantics
Lines: 209-336
erroring_leaf guards leaves where the evaluator would fail on a missing operand: it is fine only when the match is exact or the field is declared required; otherwise it fails with NullSemantics. Scope holds two sets of field names that the enclosing and chains establish: guarded fields shown present, and fields ordered against a number. numeric_ordered, null_compared_field and present_fields build those sets by inspecting the direct conjuncts. compare_leaf_of refuses an ordering comparison on a field that may be missing and is not guarded, and turns a comparison with null into an IsNull leaf. compare_op_of maps operator names to RowCompareOp. The required argument is a dyn Fn closure passed by reference, so the caller decides which fields are required.

## compile_expr
Lines: 338-503
compile_expr is the recursive core. A boolean becomes a Const. For an array it looks at the head. For and and or, it builds an inner scope, compiles each operand, and simplifies: a constant that decides the chain returns at once, a constant that does not decide it is dropped, and the result is a Const, the single operand, an All or an Any. Not wraps a boxed predicate. validate/required is accepted only on a field ordered against a number. array/includes becomes Member, HasElement or a decided Const depending on which side names a row field. str/includes becomes Contains, with a case-insensitive form through str/lower only if the needle is already lowercase.

Comparison operators accept a field and a constant in either order, flipping the operator when needed; a binding that is unresolved on one side is treated as null; two constants are decided at compile time. Any other operator is a NotExpressible::Operator. The question mark operator propagates Fail through the whole recursion.

```mermaid
flowchart LR
A[expr] --> B[and or]
A --> C[not]
A --> D[array includes]
A --> E[str includes]
A --> F[compare]
B --> G[RowPredicate]
```

## Public entry points
Lines: 505-578
compile_predicate is the public function. It calls compile_expr with the default scope, and maps a Fail to the public error: an unresolved binding becomes Const false for a Policy, which hides every row, and a Binding error for a Filter. The doc says the compiler never drops a conjunct, and that validate rejects orderings over fields that can be missing unless guarded.

lower_object_filter turns an object filter into the equality conjunction it means, returning a Cow so the input is only cloned when it changes: an empty object is true, one field is a single equality, and many fields join under and. order_of builds a RowOrder from a field and a descending flag, refusing a path as an order field.

The module root re-exports compile_predicate, lower_object_filter, order_of, NotExpressible and PredicateRole, and the kernel's fetch path calls them to decide whether a query can be pushed to a store; those callers are defined elsewhere.
