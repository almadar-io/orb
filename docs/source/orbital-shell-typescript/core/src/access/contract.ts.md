## What the file is for
Lines: 1-15
This file declares the shapes of the contract a program shows the outside: the inputs a client may send a trait, the inbound hooks a provider may deliver to, and the answers the kernel gives. The doc comment says the kernel owns the rules, in orbital-core contract files and through the KernelEngine contract methods, and this file only describes the answers, parsed at the boundary. Parsing at the boundary means that data coming from the kernel is checked once with zod, and later code can trust the types.

It imports z from zod, the JsonSchema type from the factory types, and two schemas from the state machine types, InboundVerificationSchema and PayloadFieldSchema, which are defined elsewhere. It re-exports two types from there, with export type, so users can import them from this file.

```mermaid
flowchart LR
A[Kernel answer] --> B[Zod schema]
B --> C[Typed value]
```

## Inputs and inbound routes
Lines: 16-56
ExternalInputSchema is a zod object with orbital, trait, event, a payloadSchema that is an array of payload fields, and optional description, synonyms and tier. The type ExternalInput is taken from the schema with z.infer, so the schema and the type cannot disagree. InboundRouteSchema names a hook handler: its name, orbital, trait, event, the answer event and an optional verification. InboundDelivery is an interface, not a schema, since it describes what a host passes in: headers as a read only record whose values may be undefined, and the raw body text exactly as received. Keeping the raw text matters for signature checks. InboundAnswerSchema is the HTTP answer: a status number, a body string, an optional stderr and optional response headers as a record of strings.

```mermaid
classDiagram
ExternalInput <|-- InboundRoute
InboundRoute <|-- InboundAnswer
```

## Lookups and payload issues
Lines: 57-89
InboundFoundSchema is a union of two objects: one with a route, or one with an answer to write for a hook the program does not serve, so the kernel answers either with where to deliver or with what to say. InboundOnlySchema is a nullable object with a trait and a refusal message, for an inbound hook event named on a client facing route. NameListSchema is an array of strings and OptionalNameSchema is a nullable string, which are used for the readable entities and for the identity entity or an owner.

PayloadIssueSchema describes one way a value misses its declared payload: a path, a reason from the enum missing, unknown, wrong-type and not-one-of, and an optional expected text. PayloadJsonSchemaSchema is recursive, so it is wrapped in z.lazy, which delays the reference to itself, and typed as z.ZodType of JsonSchema. It is a strict object, which rejects unknown keys, with type, properties, required, additionalProperties, items and enum. Index.ts of the package re-exports all of these.

```mermaid
flowchart LR
A[Found] --> B[Route]
A --> C[Answer]
D[Payload issue] --> E[Reason]
```
