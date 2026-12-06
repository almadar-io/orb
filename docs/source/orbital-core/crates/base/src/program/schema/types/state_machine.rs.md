## What this file is for
Lines: 1-62
state_machine.rs defines the state machine of a trait: states, events, transitions and scheduled ticks. It is a submodule of the schema types module, importing the parent's names with a glob, and the parent re-exports its public items.

StateMachine holds a Vec of StateDefinition, an optional list of EventDefinition meant for documentation, and a Vec of TransitionDefinition. It derives PartialEq along with the usual Debug, Clone, Serialize and Deserialize.

propositions_mut returns every proposition the machine states, which means each state's holds expression and each transition's ensures expressions. Its return type is impl Iterator with items of mutable references. The method first destructures self with a struct pattern, StateMachine with states, transitions and dot dot, which splits the mutable borrow into two independent field borrows. That is what lets it iterate both lists at once. It then chains filter_map over states with flat_map over transitions, where the flatten call turns each optional list into an iterator of its items.

StateDefinition has a name, optional initial and terminal flags, a description, a time bound in milliseconds that comes from a state for N seconds form, and an optional holds expression proved by validation with no runtime effect.

```mermaid
classDiagram
StateMachine --> StateDefinition : states
StateMachine --> EventDefinition : events
StateMachine --> TransitionDefinition : transitions
TransitionDefinition --> StringOrArray : from
```

## Events and inbound deliveries
Lines: 63-161
EventDefinition documents one event. Its fields cover the key, optional id, name, description, synonyms, tier, payload schema in a Shared Vec of PayloadField, the same payload entity and spread markers that EmitDefinition has, and three flags that say how outside callers reach it: input, listened, and inbound. PayloadField is defined in the events module.

InboundDeclaration names the hook, the event that answers, and an optional InboundVerification. InboundVerification gives a header name and a credential name. The doc says the kernel compares them in constant time and the credential value never reaches program data. Both derive Eq as well as PartialEq, which is allowed because they hold only strings.

## Transitions
Lines: 162-231
TransitionDefinition is the core of a state machine. It has a from field of type StringOrArray, a target state, an event name, an optional event id, an optional guard expression, an optional list of effect expressions, an optional ensures list, and await_render, a list of predicted renders computed by the compiler and never authored. AwaitRender is defined in the crate's ir types module.

StringOrArray is an untagged enum with Single and Multiple variants, so JSON can give either a string or an array. A Display impl writes a single name or a bracketed, comma joined list, using write! with the join method. matches checks whether a state name is among them, with any for the array. states returns a Vec of borrowed strs.

```mermaid
stateDiagram-v2
[*] --> from
from --> guard : event arrives
guard --> to : guard holds
guard --> from : guard fails
to --> effects : effects run
```

## Ticks
Lines: 232-339
TickDefinition describes a scheduled tick. It has a name, an optional interval as StringOrNumber, an optional at expression for a deadline tick, a guard, required effects, an applies_to list of states, a description, and three flags or values: background, while_visible and after_entry_ms. Several are renamed for the wire, for example runsInBackground.

duration_ms parses an interval into milliseconds. A number is clamped to zero with max and cast to u64. A string is trimmed, split at the first non-digit with find and split_at, the digits are parsed with the question mark on an Option, and the unit decides the multiplier: ms or none, s, m or h. Any other unit gives None. The comment calls it the one duration parser and the Rust twin of a TypeScript one.

is_deadline is true when the tick has an at expression or an after-entry delay. interval_ms returns None for the frame keywords, which mean once per client frame, and otherwise falls back to one second when the interval is not a duration. StringOrNumber is an untagged enum with a string or an f64.

The runtime kernel and the client tick scheduler, defined in other crates, call interval_ms and is_deadline. The compiler and validators read the state machine types, and TraitDefinition in the traits module holds a StateMachine and a list of ticks.
