## What this file is for
Lines: 1-85
This module is the pure half of three kernel abilities an LLM tool loop is written with. program/inputs reflects over the running program's declared external inputs. program/dispatch fires one of them as the caller. persist/read-named reads an entity chosen at run time through its read policy for the caller. The kernel, in the runtime crate, runs the plan and the host runs the dispatch. This file holds what both execution paths share: what an input reflects as, the JSON Schema of a payload, how an argument is checked against a stated payload, how an address resolves and what a dispatch plan is before the host is asked. It has a TypeScript twin, and one shared corpus of test vectors pins both.

The constant AGENT_PORT_OPERATORS is a fixed-size array of eight operator names, and is_agent_port_operator tests membership. AgentPortFailure is a struct with an error message and a list of typed error Values; its constructor plain takes impl Into String, a generic parameter bound by a trait that lets callers pass a str or a String. Small private helpers build kernel Values: text, object with a const generic array length N, through_json which round trips a serializable item through JSON, and refusal which builds the answer a model gets, with ok false.

```mermaid
flowchart LR
A[plan_inputs] --> B[AgentPortFailure]
C[plan_dispatch] --> D[DispatchPlan]
E[read_named_target] --> B
F[helpers] --> A
F --> C
```

## Reflecting inputs and reading options
Lines: 87-191
reflect_input turns one ExternalInput into a Value with its orbital, trait, event, a dotted address, optional description, synonyms and tier, the payload schema, and a parameters field holding a JSON Schema. A caller may pass a stated payload that replaces the input's own, using Option unwrap_or.

INPUTS_OPTIONS lists the eight options program/inputs accepts. InputsReads is a struct deriving Default, with the runtime reads a call also asks for: state, frames, stats, trace, owners, turns and ended. inputs_reads parses these from the first argument. Each option is read with a match on the optional Value, giving a default when absent and a clear error string when the kind is wrong. The ended option collects an iterator of Results into one Result, so one bad session id fails the whole read. The trace count is converted with usize::try_from, which refuses negative numbers.

## Planning program/inputs
Lines: 193-297
Selection is a private struct pairing an event with an optional replacement payload. select_option checks the options object, rejects unknown keys, requires the select value to be a list of records with only the event and payload keys, and decodes each payload through JSON into a Vec of PayloadField. The constant SELECT_SHAPE gives one shared error message.

plan_inputs is the public function. It refuses more than one argument, validates the options, looks up each selected address with find_input_by_address, and builds a result object holding every input, the readable entities and the selected inputs. The error type is AgentPortFailure, and map_err converts string errors into it. payload_schema_to_json_schema and payload_issues are thin wrappers over the payload_check module, which owns the schema and the walker, so both execution paths use one rule.

## Issues as data
Lines: 299-387
json_kind names the kind of a Value for messages, using an exhaustive match over every variant. split_path_part splits a path part such as tags[1] into a key and trailing indexes, scanning the char indices with chain and once to include the end position, and using strip_prefix and find on string slices. value_at follows an issue path through objects and arrays and returns an Option of a reference with the lifetime of the root value. The question mark operator on Options stops the walk when a key is missing.

issues_value turns each PayloadIssue into a Value with path, reason, expected and, for a wrong-type issue, the kind of value that was sent. readable_entities_of forwards to the external_inputs module, the one rule.

```mermaid
flowchart LR
A[payload_issues] --> B[issues_value]
C[value_at] --> B
D[split_path_part] --> C
B --> E[json_kind]
```

## The dispatch plan
Lines: 389-488
DispatchPlan is an enum with five variants. Failed means the effect itself is malformed. Refused carries the answer to give a model. Dispatch carries an input and a payload. Request carries a payload and the options of an event request. Inbound carries a handler name, a body and headers. Data inside the variants makes the enum a sum type, so the compiler checks that every caller handles each case.

inbound_plan validates an inbound delivery and returns Result of a plan. inbound_ask returns the ask a host delivers, and inbound_ask_of builds it. A private enum Arguments separates a payload from a refusal, and arguments_of accepts nothing, an object or JSON text, using a binding with the at sign pattern to keep the matched value. dispatch_arguments wraps it for outside callers.

```mermaid
classDiagram
DispatchPlan <|-- Failed
DispatchPlan <|-- Refused
DispatchPlan <|-- Dispatch
DispatchPlan <|-- Request
DispatchPlan <|-- Inbound
```

## Request options and plan_dispatch
Lines: 490-659
DISPATCH_REQUEST_OPTIONS lists 16 option names. request_target_options reads the dispatch facts from the language registry and calls expect, which panics with a message if the facts were never installed. calling_trait_event takes two lifetime parameters and an iterator of option keys by mutable reference, and decides whether a bare event address with a request option and no target is addressed at the calling trait. list_of_records and request_option_error check each option's shape with a match on the key name. schema_option splits the options into a payload contract and a request map, enforces that stream and framed need wire, and decodes the schema.

plan_dispatch is the main function. It uses a closure named failed to build Failed plans. It handles an inbound-only call, checks the argument count and the address, parses schema options and arguments, and then takes one of two routes. With request options it fills in the calling trait's orbital and trait, checks that the address equals the request's own, checks the payload against any contract, and returns Request. Otherwise it finds the declared input by address, refuses unknown ones, checks the payload, and returns Dispatch with a cloned input.

## Reading named entities
Lines: 661-693
read_named_target takes the arguments and the list of readable entities and returns the entity name as a String, or an AgentPortFailure. An unknown name returns a failure with a typed error entry holding the code UNKNOWN_ENTITY_CODE and the message. read_named_result builds the answer: entity, row count and rows.

## Shared-vector tests
Lines: 695-900
The test module includes the shared JSON vectors at compile time with include_str, a macro that embeds a file's text in the binary. Helpers normalize numbers, convert Values to JSON, and filter cases by operator name, returning an impl Iterator with a lifetime. Three tests run every shared vector for program/inputs, program/dispatch and persist/read-named and compare the kernel's answers with the stored expectations. Other tests cover path splitting, a wrong-type issue naming the kind sent, and, from line 874 on, helper builders for payload fields with relations.

```mermaid
sequenceDiagram
participant Test
participant vectors
participant plan_dispatch
Test->>vectors: load cases for an operator
vectors->>Test: args and expect
Test->>plan_dispatch: args, inputs, caller
plan_dispatch->>Test: DispatchPlan compared to expect
```

## Relation tests and wire parity
Lines: 901-1015
Tests tagged with a behaviors gap code check that a relation field is advertised as its id string, not an object, and that a to-many relation is a list of ids. The key parity test checks that the wire path and the kernel path produce the same schema and the same issues for one fixture across several sent values, which ties this file to the payload_check module. Further tests check that an instant is text on the wire and that only the agent-port operators are named. The inputs test covers the state, stats, trace, owners, turns and ended options and a table of bad options with the message each must contain.

## Dispatch request tests
Lines: 1017-1121
These tests plan an inbound delivery from options, with controls for bad shapes. A helper request builds an options record and plan_request runs a full dispatch. One test loops over each request option and checks it is carried to the host; another loops over malformed options and checks each is refused with the expected message, with a control that null traits means discovery.

## Operator table tests and calling trait events
Lines: 1123-1184
The last tests check that the target options and bus-excluded events equal the operator table's, that dispatch facts install once and conflicting facts are refused, that the emit slots match the operator table, and that an event request naming no target is addressed at the calling trait, with controls for a dotted address, a missing orbital and a partly named target.

Elsewhere in the crate, the runtime kernel's agent_ports module calls these planners and runs the result, and the host answers the dispatch. Those parts are defined outside this file.
