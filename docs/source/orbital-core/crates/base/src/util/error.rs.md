## What this file is for
Lines: 1-31
This file defines the error types for Orbital core operations. It sits in the util module of the base crate. It imports Error from the thiserror crate, whose derive macro writes the Display and std::error::Error impls from attributes, so the messages sit next to the variants.

OrbitalError is the main enum. Each variant has an error attribute with a message template. SchemaParse wraps a serde_json::Error and SchemaParsePath wraps a serde_path_to_error error that records where in a document the failure happened. The from attribute on a field makes the derive generate a From impl, so the question mark operator converts those errors into OrbitalError automatically. SchemaValidation, StateMachine and EffectExecution carry a String. Eval wraps EvalError, defined in the same file. Io is only compiled when the std feature is on, because it wraps std::io::Error, and the cfg attribute removes the variant otherwise.

```mermaid
classDiagram
OrbitalError <|-- SchemaParse
OrbitalError <|-- SchemaValidation
OrbitalError <|-- Eval
OrbitalError <|-- Io
Eval --> EvalError
```

## Evaluation errors and the Result alias
Lines: 32-62
EvalError lists the ways evaluating an expression can fail. UnknownBinding and UnknownOperator carry names. TypeMismatch has named fields expected and actual, and the message template interpolates them by field name. ArityMismatch names the operator and gives expected and actual counts as usize. DivisionByZero has no data. IndexOutOfBounds gives the index and length. InvalidArgument carries text.

The last line defines a Result alias with one type parameter whose error is fixed to OrbitalError. A type alias like this shortens signatures across a crate.

The rest of the crate uses EvalError heavily. value.rs, for example, builds TypeMismatch and InvalidArgument errors in its strict accessors, and the evaluator returns these errors from operators. Other modules that load or check schemas return OrbitalError.
