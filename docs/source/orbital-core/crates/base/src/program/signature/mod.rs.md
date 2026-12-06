## What this file is for
Lines: 1-62
mod.rs is the root of the signature module. The header says it is the one reader of the installed operator table's type language and the one resolver of its type variables. There are no generic types in the language. An operator that works over many types declares type variables in its signature, such as array/first taking a list of T and returning T. A CallBindings value binds them one argument at a time, and Signature::result reads the call's result type from those bindings. The runtime check and the compiler's static check both use this one resolver, so they cannot disagree.

The file starts with a cfg gated prelude import and imports BTreeMap and fmt. It declares a private submodule small and imports SmallMap and SmallSet from it, which are compact collections defined elsewhere. It imports OirType and OirField from the ir module, the registry types EmbeddedOperator, EmbeddedOperatorParam, OperatorTypeRef and OperatorTypeRefKind, and two helpers from type_compat.

absent_slot and is_absent_slot wrap OirType methods for a tuple slot whose runtime value is null. Known is an enum describing what is known of one argument: a Type, an EmptyList, Void, Absent or RecordWithNulls with its present record and null keys. LambdaResult is a type alias for a reference to a dyn Fn trait object over a slice of optional types, with a lifetime.

```mermaid
classDiagram
Signature --> CallBindings : binds
Signature --> Actual : checks
Actual --> Known : known
Signature --> Mismatch : errors
Signature --> Mode : strictness
```

## Actual, Mode and Mismatch
Lines: 63-161
Actual describes one argument as the checker sees it: its Known value, the text if it is a literal string, the texts of a literal list of strings, and a lambda result function if it is a lambda. It has a lifetime parameter because the lambda is borrowed. unknown builds an empty one and of_type builds one with a type, using struct update syntax with the dots form.

Mode is a Copy enum with three checking strengths. Static is the old lenient reading that the compiler no longer uses, Runtime checks types of evaluated values, which carry no field information, and Proof is the strict static check where an argument of no informative type is undetermined wherever a type is declared.

Mismatch is the error enum: Type, Conflict, NoField, Undetermined, MaybeAbsent, NullOperand and MissingResult, each with named string fields. A manual Display impl writes a sentence for each. Type and Conflict share one arm through an or pattern that binds the same names. Implementing fmt::Display gives the error a to_string method.

## CallBindings
Lines: 162-277
NamedTypes is a private newtype around an Arc of a BTreeMap from names to types. Its Default impl uses a static OnceLock to hand out one shared empty map, so a call that names no types allocates nothing. Deref to the map lets it be used like the map itself.

CallBindings holds the variables a call has bound so far. Its fields use SmallMap and SmallSet and record bound types per variable, key arguments per variable, closed records for map positions, key arguments that name no field, defaults supplied for field-of parameters, and sets of variables that are defaulted, nullable, voided, empty-list typed or empty-element typed. It also holds a strict flag, the current argument index, a shape name and the named types. The struct derives Default and Clone. new makes one, and clear empties it while keeping storage so it can be reused for the next call.

use_named_types installs the program types. agrees checks subtyping in both directions, admits checks one direction, note_empty_element records variables in an empty list's element type with a helper variables_in, and bound and last read the first and latest binding of a variable.

## Signature and its readers
Lines: 278-413
FieldProjection records the argument positions of a source record, a key and an optional default, for the operator table, and derives serde traits with camelCase names. Signature is a Copy struct holding a borrowed parameter slice, arity bounds, whether it checks anything, the return type and the semantics string, with a lifetime parameter tied to the operator it was built from. Signature::of builds one from an EmbeddedOperator.

The reader methods are rejects_null, arity_breach, formal, returns, arity, semantics, field_projection, shape_position, reads_lambda_twice and lambda_child_parameters. formal returns the declared type for an argument index, falling back to the rest parameter when the last parameter starts with three dots or the operator is unbounded. rejects_null takes care of a placeholder position, an optional operand written before a later declared one. field_projection scans the parameters with a let-else on each tagged kind and picks a slot by a match returning a mutable reference to one of three Option variables, and refuses a signature that gives the same role to two parameters, using Option::replace.

## Binding an argument
Lines: 414-566
bind_declared_node sets the variable of a children-of parameter. checks_anything returns the cached flag. The central method is bind. It first applies two special rules: for operators whose semantics are union-of-args or branch-union, a new record type is merged with the prior binding through unify_structs, defined elsewhere, and a join of typed records that cannot be merged is reported as undetermined. Then it chooses between two binding styles. At Runtime a mismatch fails the whole call, so it binds in place. For static modes, it binds into a clone named scratch and copies it back only on success, so later arguments still see the earlier bindings after a mismatch. The actual work is bind_type, defined in bind.rs.

bind_shape_literal checks a literal object against a closed object parameter field by field: every declared field must be present unless optional, each value must fit its field's type, and no undeclared field may appear. It returns an Option of Result, with None meaning the parameter is not a closed shape. Error messages name the offending field.

## Finishing a call and the result
Lines: 567-688
finish checks what only the whole call decides. In strict mode an empty list that nothing typed is undetermined. For each key argument that named no field of its record, it is an error only if the call reads that field and supplies no default, or the segment is impossible. The Err value carries the argument index and the Mismatch.

result resolves the declared return type under the bindings through resolve, a function from resolve.rs. formal_type does the same for a parameter, treating a key-of parameter as a number for a list and a string otherwise. result_without_null takes the single non-null member of a union return. result_with_options reads a semantics string of the form option-branch with an index and field, asks the caller's closure which branch was selected and picks that union member. returns_void and result_is_void answer whether the operator or the call yields no value.

## Submodules and exports
Lines: 689-708
The file declares submodules records, paths, describe, shapes, bind and resolve, imports the first five with glob use for internal sharing, and re-exports a few items publicly: concrete_type, project_children_type, type_at_path, describe_type, nominal_type and resolve. Keeping most items pub(super) and re-exporting only these is how the module hides its internals.

The module declares a tests submodule under cfg(test). The rest of the crate, including the evaluator's runtime argument check and the compiler's static check, defined elsewhere, drive Signature, CallBindings and Actual through this interface.
