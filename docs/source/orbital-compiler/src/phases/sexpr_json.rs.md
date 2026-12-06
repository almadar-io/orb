## What this file is for
Lines: 1-18
This small module converts an SExpression tree into a serde_json value. The header says it is shared by the compose phase and the closed-circuit validator, both defined elsewhere. SExpression is the schema's own expression type, and it is the form that guards and effects are stored in. The JSON form is what other code expects when it inspects or serializes those expressions.

sexpr_obj_to_json_map takes a reference to an SObject and returns a serde_json Map. It iterates over the key and value pairs and inserts each key as a String and each value converted by sexpr_to_json. Taking a reference means the caller keeps ownership of the input.

## The conversion match
Lines: 19-33
sexpr_to_json is a recursive function with a match over every variant of the SExpression enum. Strings are cloned and unwrapped with into_inner, since they sit in a wrapper type from the schema crate. Numbers go through Number::from_f64, which returns an Option because JSON cannot hold NaN or infinity, and unwrap_or(0.into()) turns those into zero. That is a lossy fallback worth knowing about. Bool and Null map straight across.

Arrays map each element with the function itself passed as a closure argument, and collect into a Vec. Objects call the map helper above, so the two functions call each other. A match must cover all variants, so adding a new SExpression variant would force an update here.

```mermaid
flowchart LR
A[sexpr_to_json] --> B[Scalars]
A --> C[Array]
A --> D[Object]
D --> E[sexpr_obj_to_json_map]
E --> A
```

Compose and the closed-circuit validator call these two functions whenever they need a JSON view of an expression.
