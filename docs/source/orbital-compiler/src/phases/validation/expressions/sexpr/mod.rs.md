## What this module is for
Lines: 1-13
This is the module file for the sexpr folder of the compiler's validation phase. Its doc comment says it validates S-expression syntax, operators, arity and binding references, and that it was ported from a TypeScript validator. It contains no logic of its own. It declares three child modules and chooses which of their items the rest of the crate may see.

The declarations are mod arity, which stays private, pub(crate) mod operators, visible to the whole crate, and mod validate, which stays private. Visibility in Rust is set per item: a private module can still have its chosen items re-exported with pub use, which is how this file builds a small public surface from private parts.

```mermaid
flowchart LR
A[sexpr] --> B[arity]
A --> C[operators]
A --> D[validate]
```

## Re-exports
Lines: 10-13
pub use arity::ArityRule exposes the arity rule struct. pub use operators exposes effect_category_operators and is_effect_category_operator, which let other modules ask what the operator table calls an effect. pub(crate) use validate::render_sexpr_brief shares a helper that prints an expression briefly, with crate-only visibility.

The last line publishes four items from validate: validate_all_sexprs, validate_sexpr, validate_trait_sexprs and the SExprContext type. These are the entry points that callers elsewhere in the compiler use to check expressions. Their bodies are in validate.rs.

## How the crate uses it
Lines: 13-13
Other files reach these functions through the sexpr path. For example the effect folder's utils module imports effect_category_operators from here to build its list of effect operators.
