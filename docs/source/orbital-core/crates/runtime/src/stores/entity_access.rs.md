## What this file is for
Lines: 1-25
This module is the single owner of row-level entity access. It applies every declared read, create, update and delete directive, plus the call-site fetch filter. An access directive is an S-expression predicate evaluated once per row with the entity sigil bound to the row under test (the incoming data for a create) and the user sigil bound to the viewer. Every fetch and persist path goes through here, so an ownership-scoped result narrows identically no matter which handler served it. The header names the defect it prevents: a sibling trait skipping a call-site filter.

The imports bring in the evaluator and BindingContext from the eval crate, schema types, SharedEntity and Value from the base crate, and HashMap. The std prelude line again keeps no_std builds working.

## Collecting user literals
Lines: 26-106
collect_user_field_literals walks an SExpression and fills a map from a user field name to the literal strings compared against it. It matches on the expression: an Array whose first item is an operator string is inspected; an Object visits its values; anything else is ignored. For equality operators or array/includes with at least two arguments, it finds which side holds the user sigil by content, never by position: for includes, the sigil may be the haystack (position 0) or the needle (position 1). The tuple of two slice references is chosen with an if. Literals that do not start with an at sign are added once per field. After the check, it recurses into every child so nested and, or and not nodes are walked transparently. The doc says a collected literal is a candidate a viewer might satisfy, never proof.

## Role satisfying a policy
Lines: 108-154
role_satisfying_policy picks the user role that would pass a create, update or delete policy of an entity. It returns Option of a field and value pair. The question mark on Option makes each missing piece, such as no identity entity, no entity of that name, no policy for that kind, no role vocabulary, no accepted literals, return None. The result is the first role in the identity entity's declared vocabulary that also appears among the literals, so it is deterministic and never forced. Verification tooling calls it so a role-only policy is walked with a viewer who can pass.

```mermaid
flowchart LR
A[schema] --> B[identity entity]
A --> C[entity policy]
C --> D[collect literals]
B --> E[role vocabulary]
D --> F[first matching role]
E --> F
```

## Policies and collection inheritance
Lines: 156-275
EntityAccessPolicies is a struct, derived Debug, Clone and Default, that holds the four optional directives as Values and much more: the persistent collection, an inherited flag, required create fields, required fields, intrinsic fields, derived fields as name and expression pairs, per field update rules, a create_server reason, declared defaults and whether a createdAt field is declared. is_declared is true only when the entity's own author declared some directive and it was not inherited.

resolve_collection_inheritance takes a mutable EntityAccessTable, the alias for a HashMap from entity name to policies. It first builds a map from collection to the first declared policy, using entry and or_insert_with. Then for every entity that declares none, it adopts the collection's policy and marks it inherited. The reason is that a collection is one table, and two entity declarations over one table cannot carry different visibility rules; without it, an atom's entity on the same collection would list everything. It only ever adds a restriction.

## Read access and fetch scoping
Lines: 277-367
apply_read_access takes a mutable vector of rows, optional policy and filter, a binding context and an entity type name. It does nothing when both are absent. It converts both predicates to SExpression with try_from, clearing all rows if conversion fails, because a predicate that cannot be evaluated must never widen the result. Then it takes the rows out with mem::take, binds each row as the entity in a cloned context, evaluates each predicate, and keeps the row only if all are true; an evaluation error drops the row and logs a warning. mem::replace swaps the context's entity back so the row is moved, not cloned.

scope_fetched_rows applies read access, records the total, then drains the offset and truncates to the limit, returning the total before the window. The attribute allow too_many_arguments silences a lint.

```mermaid
sequenceDiagram
participant H as FetchHandler
participant A as scope_fetched_rows
participant E as Evaluator
H->>A: rows policy filter ctx
A->>E: evaluate per row
E-->>A: bool or error
A-->>H: total count
```

## Mutation checks and field updates
Lines: 369-530
AccessDenied is a tuple struct around a String with into_message and a Display impl; it is the typed fact a persist failure's denied code comes from. check_mutation_access evaluates a create, update or delete policy against the target row and returns Ok or Err, failing closed when the predicate errors. field_update_rules lists fields that carry their own update rule. changed_fields compares a patch to the existing row, treating a missing current value as null, so a patch that repeats the current value asks no rule. changes_only_server_fields checks that all changed fields are server fields.

CreateRule is a Copy enum, Allowed or CheckPredicate, and create_rule decides it from the create_server reason, whether a predicate exists and whether the step is a program step. check_field_updates walks the rules for changed fields: a server field needs a program step, and a predicate field is evaluated, again failing closed. FieldUpdate has the variants Server and Policy, handled by match.

## Derived fields and required columns
Lines: 532-613
derived_field_exprs lists derived fields. DerivedFailure names a field whose expression failed, so the write fails and nothing is stored as null. apply_derived computes each derived field in declaration order, rebinding the entity to the row so far, so a later field may read an earlier one, and replaces any caller supplied value. intrinsic_field_names lists intrinsic fields. required_create_field_names delegates to the entity definition, and its doc lists exclusions such as stamped, intrinsic, defaulted and merged fields. missing_required_fields reports which required names are absent, null or an empty string.

## Tests and re-exports
Lines: 615-956
The first test module builds rows and an ownership predicate with the equal operator over the entity member id and the user id. Tests show rows scope to the viewer, a different viewer gets the complement, no viewer scopes to nothing, absent policy and filter keeps everything, the policy and filter combine with and, and create, update and delete are checked against the right row. Control tests cover create_rule's three cases and a refused mutation being the typed AccessDenied error.

The second module checks role_satisfying_policy over JSON schema fixtures: strict equality picks the declared role, declaration order breaks ties, None when no roster role fits or the entity declares no policy for that kind, and a reversed array/includes with a literal array haystack. The file ends with re-exports of the vocabulary helpers from the base crate. The crate root re-exports apply_read_access, check_mutation_access, scope_fetched_rows and EntityAccessTable; kernel registration builds the table and the fetch and persist handlers call these functions, defined elsewhere.
