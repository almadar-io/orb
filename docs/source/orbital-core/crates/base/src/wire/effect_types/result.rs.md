## What this file is for
Lines: 1-41
This file holds the types that describe what happened after an effect ran: the persist operation kinds, the log level, the result record and the outcome enum. It is a child module of effect_types and begins with use super::star, so Effect, Value, FetchEmit and RuntimeEnvironment come from the parent, which defines or imports them.

PersistOperation is a Copy enum with Create, Upsert, Read, Update and Delete, serialized in lowercase. Its from_str method is an ordinary associated function that returns Option, and an allow attribute for the clippy lint should_implement_trait explains why it is not the FromStr trait: that trait must return a Result. The method lowercases the text and matches on it, so the parse ignores case.

LogLevel is an enum of Debug, Info, Warn and Error. The attribute default on the Info variant, together with a separate derive of Default, makes Info the default. A derived Default on an enum works when one variant is marked as the default.

## The EffectResult record
Lines: 43-93
EffectResult is a struct that pairs the effect that ran with an outcome and a set of optional extras. Its fields are the effect, the outcome, an optional return value, an optional error message, an optional entity type, an optional total count, two booleans named persist_success and completion, an optional code, a vector of refused deliveries and an optional batch failure. The doc comments tie several of them to numbered rules: EXEC-QUEUE-4 explains that completion marks a reply that must not be merged with an earlier identical delivery, and EXEC-QUEUE-9 says refused lists cross-unit deliveries that were turned down. The types ServerEffectCode and DeliveryRefused are defined elsewhere.

BatchFailure is a small Copy struct with an index and a completed_count. It records where a persist batch stopped, and the comment notes that a store running the batch atomically has already rolled the earlier operations back.

```mermaid
classDiagram
EffectResult --> Effect : effect
EffectResult --> EffectOutcome : outcome
EffectResult --> BatchFailure : batch_failure
EffectResult --> Value : return_value
```

## Constructors and builders
Lines: 95-272
The impl block holds associated functions that build an EffectResult. executed, executed_with_value, executed_fetch, executed_row_set, noop, delegated and failed each spell out every field, giving defaults to those they do not use. executed_fetch stores the entity type from a borrowed string slice with to_string and keeps the total count. executed_row_set stores a marker built by row_set_marker and takes the entity type from the RowSetRef, defined in another module.

host_asked uses struct update syntax: it writes the outcome and then dots in the rest from Self::executed, so one field changes and the others copy over. That is the pattern Rust offers to avoid repeating a long literal.

Several methods take self by value, declared mut self, change a field and return self. as_completion, as_persist_success, with_batch_failure and with_code work this way, which gives a builder style where calls chain and ownership moves through each step without a copy. with_declared_routes asks the effect for its emit_slot, a method from effect.rs, and writes a clone of the declared FetchEmit into it.

routed_failure matches on the outcome. For Failed it reads the effect's emit_routes with the question mark operator, which returns None early, and clones the failure name. has_routed_failure answers the same question as a bool using matches and is_some_and, without building the string. The doc says the kernel fires that event, so a routed failure counts as handled.

```mermaid
stateDiagram-v2
[*] --> Executed : executed
[*] --> NoOp : noop
[*] --> Delegated : delegated
[*] --> HostAsked : host_asked
[*] --> Failed : failed
```

## Predicates and the outcome enum
Lines: 274-325
is_executed, is_noop, is_host_asked, is_delegated and is_failed are one-line tests built with the matches macro. Patterns such as NoOp(_) ignore the payload.

EffectOutcome has five variants: Executed, NoOp with a reason string, Delegated with a RuntimeEnvironment, HostAsked for a runsOn client effect handed to the client host, and Failed. It derives Debug and Clone but not PartialEq, which is why callers use matches rather than equality.

The rest of the crate sees these types through the pub use line in mod.rs: BatchFailure, EffectOutcome, EffectResult, LogLevel and PersistOperation. The parser uses PersistOperation and LogLevel, and executors, which are defined elsewhere, build EffectResult values with these constructors.
