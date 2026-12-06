## What this file is for
Lines: 1-28
This file offers small queries about the operator table for the sexpr validator. It does not hold the table. The canonical table is in crate::embedded, and every function here asks it. That follows the project rule that nothing is baked and one source owns each fact.

The first function, effect_category_operators, is public and returns impl Iterator of static string slices. An impl Trait return type hides the concrete iterator type while promising that it yields items of the given type. The body takes the table with crate::embedded::operators, which yields pairs of name and operator, filters pairs whose category is the string effect, and maps each pair to the name as a str slice.

is_effect_category_operator does the same test for one name: get_operator returns an Option, and is_some_and applies the category check only when the operator exists.

```mermaid
flowchart LR
A[effect_category_operators] --> B[embedded operators]
C[is_effect_category_operator] --> D[get_operator]
E[is_known_operator] --> F[embedded is_known_operator]
G[has_namespace_hit] --> H[registry names_operator_basename]
```

## Known operators and namespace hits
Lines: 16-28
is_known_operator forwards to the embedded table. Its comment says only table names are operators, because bare aliases are retired.

has_namespace_hit tells whether an unknown name exactly matches the basename of a real operator under another or missing namespace. It takes the part after the last slash with rsplit and next, falling back to the whole name with unwrap_or, and asks orbital_core_base::language::registry::names_operator_basename. The validator can use this to suggest that an author meant str/join when they wrote join.

## Tests
Lines: 30-54
The test module checks that join and camelCase hit their namespaced operators and a nonsense name does not, and that the retired async operator family is no longer known while array/map is.

## How the crate uses it
Lines: 54-54
The mod file re-exports the two effect functions publicly, and keeps the module itself crate-visible so validate.rs can call is_known_operator and has_namespace_hit when it reports unknown operators.
