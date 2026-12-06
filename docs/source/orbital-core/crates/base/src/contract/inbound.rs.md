## What this file is for
Lines: 1-58
This file is the contract for inbound deliveries: the requests a program accepts from outside, such as a provider's webhook at a path under api/hooks. The header says the app declares the hook names, a trait declares the handler through a listens entry, and the host only carries bytes. The host hands the kernel a name, headers and a raw body, and writes back the answer the kernel returns. It mirrors a TypeScript file in the core package and cites the rule EXEC-INBOUND-1.

The imports bring in the inbound schema types, OrbitalSchema, TraitReference and the runtime Value and ValueMap. RESERVED_CLI_WORDS is a constant slice of words orb answers itself, such as run and help. reserved_cli_word takes a hook name, strips the prefix cli- with the question mark operator, and finds a reserved word that the command equals or that begins it as a whole word followed by a dash. The comment says a std lint reads the same list.

InboundRoute names a handler: the hook name, orbital, trait, event, the answer event and an optional verification. InboundAnswer is the HTTP answer, with a status, the body text and optional stderr, headers and exit code. Each optional field has serde default and skip attributes, so a missing field reads as None and None is not written.

```mermaid
classDiagram
InboundRoute --> InboundVerification : verifies
InboundAnswer : status
InboundAnswer : body
InboundAnswer : exit
```

## Finding routes and standard answers
Lines: 59-179
inbound_routes_of walks every orbital and inline trait and, for each event with an inbound declaration, pushes a route. The let else with a struct pattern, InboundDeclaration with name, answers and verifies, destructures the declaration and continues when the event has none. find_inbound looks for a route by name. It checks that the app declared the name and counts matching routes with two next calls on the filter iterator. The match on the tuple of the flag and the first two matches succeeds only for declared and exactly one, and every other case returns the 404 answer. A Result whose error side is an InboundAnswer carries the answer the host should write.

error_body builds a small JSON object with the json! macro. unknown_hook gives a 404, dispatch_failed gives a 500, cascade_capped gives a 500 with a code, the cap, the trait and the event, and inbound_unanswered says the handler never emitted its answer, so the host does not wait forever. inbound_unanswered_after adds failures of deferred dispatches to the message and a failures array in the body.

## Constant-time checks and verification
Lines: 180-247
constant_time_eq_bytes uses the subtle crate's ConstantTimeEq trait, so the time taken does not depend on the content. The comment says unequal lengths return false at once and the length is not treated as a secret. constant_time_eq applies it to the bytes of two strings.

sender_verified returns an Option of bool. The question mark on as_ref returns None when the route declares no check. With a check, a missing or empty credential never passes, and otherwise the comparison runs. credential_unset gives a 401 naming the missing credential.

inbound_payload builds the value the event is delivered with. It has a lifetime 'a and takes headers as impl IntoIterator of pairs of borrowed strings, so a caller may pass an array or a Vec. It lowercases names and joins repeated names with a comma, using a ValueMap. It computes verified from the named header when the route declares one, parses the raw body as JSON and falls back to Null, and inserts headers, body, rawBody and, if present, verified. The credential itself stays out of the payload.

```mermaid
sequenceDiagram
participant H as host
participant K as inbound payload
participant V as sender verified
H->>K: headers, raw body, credential
K->>V: header value and credential
V-->>K: verified or not
K-->>H: payload value
```

## Reading the answer
Lines: 248-326
inbound_only_trait finds the trait that handles an event as an inbound hook, so a client-facing request that names it can be refused. A closure with map_or(true, ...) treats a missing trait name as a match. inbound_only_message builds the refusal text.

answer_of finds the first emitted event named by the route's answer and reads status, body, stderr, headers and exit out of its payload with get_path. The optional parts are read into Result values with the unit type as the error, so one pattern handles absent, null, valid and invalid. The exit code must be a whole number from 0 to 255 and the status a whole number from 100 to 599, checked with fract and a range's contains. A bad exit gives dispatch_failed with a named message, and any other bad shape gives inbound-answer-invalid. A match with a guard builds the final answer.

answer_of_response is the response-level wrapper. It takes an iterator that also implements Clone, so it can be scanned once for the answer event and then passed on. When the answer event is missing, it returns a 500 with the response's error or inbound-unanswered. The comment names its TypeScript twin.

```mermaid
flowchart LR
A[emitted events] --> B[find answer event]
B --> C[read status and body]
C --> D[InboundAnswer]
B -->|none| E[dispatch failed]
```

## Tests and how the crate uses the file
Lines: 327-663
The tests start with the reserved word rule, including controls for a longer word and an ordinary hook. A schema helper builds a program with one orbital and a trait whose event carries an inbound declaration, with an optional second handler. Tests check that a declared handler is found, that an undeclared one, one nobody handles and one two traits handle are all refused with 404, that header names are lowercased and repeated ones joined, that an empty or non-JSON body is null while the raw text is kept, and that verification compares the header with the credential without leaking the secret. Others check the constant-time comparison on unequal lengths and non-ASCII text, the inbound-only refusal, answer selection, the stalled-delivery answer, stderr, invalid answers, response-level answers and the exit code range, two of which carry a gap code.

The rest of the crate uses these functions as the one place that defines hook delivery. Hosts and the kernel that call them are defined elsewhere.
