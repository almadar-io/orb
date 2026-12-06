## What this file is for
Lines: 1-7
This file collects small shared helpers for the passes that build proof obligations. It is a child of the obligations module in the proof directory of the eval crate, and it imports the parent's names with use super::*. The helpers cover reading config knobs, substituting names in expressions, mapping field types to solver sorts and building small values. Several are pub(super), visible to the obligations module only. A few are plain pub and are re-exported by the parent as field_sort, subst_fields and unresolved.

## Reading config
Lines: 9-98
config_read rewrites an expression so that each read of a config knob becomes the value the trait's config holds. A match on the knob's default gives Null for none, the constant itself for a number or boolean, the string for a literal string, the call itself for a closed call, and otherwise an unresolved marker. The pattern Some(v @ (SExpression::Number(_) | SExpression::Bool(_))) binds the whole value while matching one of two variants. The substitution is done by passing a closure to subst_fields, defined later in the file; the closure returns an Option, so the question mark inside it works.

closed checks that no string leaf of an expression starts with an at sign, through a recursive match with all. configured applies the next function to the assumptions and goal of an Obligation it takes by value and returns, which is a common builder style.

config_reads collects the free config knobs of an expression, tracking parameters of fn lambdas in a bound list so they are not mistaken for free reads. It returns Option<()> so that the question mark and try_for_each can stop early when another binding is read. config_decided uses that result: if the goal reads only config, the code folds the defaults into a value map, builds a binding context and asks the kernel's own Evaluator to decide the goal, giving a constant Bool goal. If anything is not decidable it returns None and the usual path continues.

```mermaid
flowchart LR
A[goal] --> B[config reads]
B --> C[fold defaults]
C --> D[Evaluator]
D --> E[constant goal]
```

## Small builders and labels
Lines: 100-138
bind joins a root and a field into an expression such as entity.field. unresolved builds the two-item array whose head is the UNRESOLVED marker. canonical serializes an expression to JSON text for messages and falls back to an empty string with unwrap_or_default. join returns None for no notes and the notes joined with semicolons otherwise, using the bool then method. path_label adds a branch number when there are several paths. unbuildable creates an Obligation with an empty body and a reason, used when the effects cannot be explored.

## Substitution over expressions
Lines: 140-202
subst_fields replaces reads of a root, such as entity.field, with a value chosen by a closure. It takes the closure as a trait object, &dyn Fn(&str) -> Option<SExpression>, which lets callers pass different closures without making the function generic. It calls subst_record, which walks the tree recursively. For a string that starts with the root, a match on the value and the remaining path decides: no value leaves the text unchanged, a value with no tail replaces it, a binding value with a tail is re-rooted, and a non-binding value with a tail becomes unresolved. Arrays and objects are rebuilt with map and collect, and other leaves are cloned. default_of finds a field's default or gives null.

## Sorts and variables
Lines: 204-249
field_sort maps a FieldType to a Sort for the solver: numbers, ints, sized numbers and money are Num, booleans are Bool, and enums and text-like types are Str with their allowed values. Other types give None and are left out. payload_sort does the same from the type name text of a payload field. add_entity_vars inserts a variable for every typed field under a root. A field is nullable when all are nullable, when declared so, or when not required and not the id. Unless all are nullable, the id variable is set as a non-null string.

## How the rest of the crate uses it
Lines: 249-249
The exec and program files use these helpers for substitution, labels, sorts and variables. The Sort, VarInfo and Vars types are defined in the formula module.
