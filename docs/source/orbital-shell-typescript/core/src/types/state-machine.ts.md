## What this file is for
Lines: 1-56
This file defines the state machine types that a trait is built from: State, Event, Guard, Transition and StateMachine, each with a Zod schema. The header says it was copied from an older schema folder so the orbitals module is self-contained. It imports the skeleton and projection schemas, the Effect schema, expression schemas and the event id schema.

State is an object type with a unique name, flags for initial, terminal and legacy final, a description, onEntry and onExit effect names and an optional holds expression. The comment on holds says it is proved by orb validate and has no runtime effect. StateSchema validates the same fields and requires a non-empty name. As in other type files, each type is followed directly by a schema, so a reader sees the static shape and the run-time check side by side.

```mermaid
flowchart LR
A[StateMachine] --> B[State]
A --> C[Event]
A --> D[Transition]
A --> E[Guard]
```

## Payload fields
Lines: 57-185
PayloadTypeWhen records one condition of a knob-conditional type: when a config knob equals a string, the field has a given type. The comment says it is the lowered form of a match block in lolo and mirrors a Rust type.

PayloadField describes one field of an event payload. The type is any non-empty string, the primitives being canonical and entity names such as CartItem or [CartItem] also being valid. It also has required and nullable flags, a description, additionalProperties, a closed values list, nested properties, typeWhen, the entity the field is an instance of, a projectedFrom value and items for arrays. It refers to itself through additionalProperties, properties and items, which is a recursive type.

PayloadTypeContainer is a discriminated union on kind: array, map, object or opaque. payloadTypeContainer reads a type string and returns one. It compares to the words array and object, parses Map with angle brackets by slicing out the inner text and splitting at the first comma, and parses square-bracket arrays by slicing off the brackets. Everything else is opaque. slice, startsWith and endsWith are plain string methods.

payloadFieldShape is a plain object holding the shared Zod members. It uses z.lazy for the recursive members so the schema can name PayloadFieldSchema before it exists. Two schemas spread it with the spread syntax: PayloadFieldDescriptorSchema allows an empty name for nested members, and PayloadFieldSchema requires a name.

## Events and inbound deliveries
Lines: 186-285
InboundDeclaration says what an inbound event declares: the hook name, the event that answers, and an optional verification. InboundVerification names a header and a credential that must match, and the comment says the compare is constant-time and never exposes the credential to program data. Their schemas follow.

Event is the larger type. It has a key in UPPER_SNAKE_CASE, an optional id, a name, a description, synonyms, a tier, a payloadSchema array and a payloadEntity marker. Further fields say whether the event is an external input, whether it was declared in the trait's own listens block, and whether it is an inbound delivery. A long comment on payloadEntity names the Rust field it mirrors and the resolver that re-derives the payload schema after an override. EventSchema validates it with z.enum for the classification.

## Guards and transitions
Lines: 286-370
Guard is a named condition with an Expression, which must be an S-expression array. The doc example shows a guard written as a list with the operator first. GuardSchema validates it.

Transition has from, to, event, an optional event id, a guard that may be an Expression or null, an effects array of Effect, an ensures list, a description and awaitRender. The comment says awaitRender is computed by the compiler in the resolved schema and never authored or persisted. TransitionSchema uses nullish for the guard and description, which accepts both null and undefined.

## The machine and its helper
Lines: 371-426
StateMachine collects states, events, transitions and optional guards. Its schema requires at least one state. The input types StateInput through StateMachineInput are z.input of each schema, meaning the type before defaults and transforms apply.

isCircuitEvent returns true when an event name does not start with an underscore. The comment says system events such as _INIT and _TICK start with one, so the user-defined events are the ones that take part in the closed circuit. The barrel file index.ts re-exports all of this, and trait.ts builds the trait on top of these types.

```mermaid
classDiagram
StateMachine --> State : states
StateMachine --> Event : events
StateMachine --> Transition : transitions
StateMachine --> Guard : guards
Transition --> Effect : effects
```
