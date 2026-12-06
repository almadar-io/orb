## What this file is for
Lines: 1-23
This is the mod.rs of the effect_types module in the base crate's wire folder. It declares the child modules, holds a few small shared types, and re-exports the public names, so code elsewhere writes one path for all of them. The first lines gate the std prelude on the std feature and import Shared, Value, ValueMap, EvalError, OsOp and SExpression from sibling modules, which are defined elsewhere. The child modules pick these up through use super::star.

call_key_text takes a reference to a Value and returns Result of a string slice or an EvalError. A match with a guard, Value::String(text) if !text.is_empty(), accepts only non-empty strings, and anything else becomes an InvalidArgument error that shows the offending value. The returned slice borrows from the input, so no string is copied.

## Environment, completion events and delivery
Lines: 24-89
RuntimeEnvironment is a two-variant enum, Server and Client, that derives Copy, Eq, Hash, serde traits and Default. The attribute default on the Server variant makes it the value Default::default returns. is_server and is_client use the matches macro, which tests a value against a pattern and gives a bool.

FetchEmit holds four optional event names: success, failure, cancelled and on_message. Each field carries the serde pair that defaults on read and omits on write when None. Its is_empty method says no completion event is declared. It checks success, failure and cancelled but not on_message, since the comment on that field says live messages are delivered by the host and never in band.

FetchDeliver is an enum with Rows and Ids, serialized in lowercase, with Rows as the default. Its is_rows method is private, but effect.rs, a child module, names it in a serde skip_serializing_if attribute. A child module may use its parent's private items, which is why no pub is needed.

```mermaid
flowchart LR
A[call_key_text] --> B[Effect]
C[FetchEmit] --> B
D[FetchDeliver] --> B
E[RuntimeEnvironment] --> B
```

## Module wiring
Lines: 91-99
The three mod lines declare effect, result and parse as private child modules. The pub use lines then export Effect, NavigateOperands and CLIENT_EFFECT_KINDS from effect, three parser functions from parse, and BatchFailure, EffectOutcome, EffectResult, LogLevel and PersistOperation from result. This is the facade pattern: the folder layout stays private and the public path is effect_types plus the name. The tests module is compiled only under cfg(test).

Elsewhere in the crate, other code reaches Effect, parse_effect and the result types through this module. How callers use them is defined in those callers and is not shown here.
