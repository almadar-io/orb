## What this file is for
Lines: 1-8
This module defines the wire shapes for the I/O a dispatch asks of its host and the answers the host sends back. It sits in the embed wire layer of the runtime crate, next to the other wire modules, and pulls everything from its parent with a glob import (use super::*). The wire types are plain serde data: they cross the boundary to hosts written in other languages, so each is built to serialize to JSON.

Two attribute habits repeat through the file. A conditional derive adds ts_rs::TS only when tests run with the ts-export feature, which is how TypeScript declarations are generated from these same Rust types. The serde attributes (tag, rename_all) fix the JSON field names and the discriminator.

## IoRequestWire, the ask
Lines: 9-188
IoRequestWire is an enum with one variant per kind of I/O the kernel can ask for: row reads and writes (ReadRow, ListRows, QueryRows, WriteRows, CommitRows, CreateRow, WriteRow, DeleteRow), service calls (CallService, CancelCall), Substrate, PageFacts, Prompt, Embed, Tab, the secret asks, Deliver, Guest, Random, Clock, Sealed, Gpu, Os and a family of Credential asks.

The enum is internally tagged: serde writes the variant name into a field called kind, and every variant struct is renamed to camelCase. An enum is a type that is exactly one of its variants, and match is how Rust forces a reader to handle each one. Optional fields use Option with default and skip_serializing_if, so an absent key and a None mean the same thing on the wire.

Some variants carry notes worth reading. Guest is an ask whose kernel lives in the asking process, so a wire host can only refuse it. Sealed is answered by the kernel itself and a host never receives it. Gpu holds its arguments on the server under a ticket, and the host answers by ticket without seeing the bytes. Secret values use a SecretText type with a ts type override of string, so the generated TypeScript sees a plain string.

```mermaid
flowchart LR
A[IoRequestWire] --> B[Row asks]
A --> C[Service asks]
A --> D[Credential asks]
A --> E[Kernel only asks]
A --> F[20 more kinds]
```

## The credential grant wire type
Lines: 190-264
CredentialGrantWire is a struct that mirrors the kernel's CredentialGrant for the credential-connect ask. The code and verifier travel as SecretText to the host that exchanges them.

Two From impls convert in both directions. From a reference (From<&CredentialGrant>) clones every field, wrapping the code and verifier in SecretText::new. From the owned wire value moves the fields back out, with into_inner unwrapping the secrets. Taking a reference versus taking ownership is the borrowing idea at work: the first leaves the source intact, the second consumes the wire value so no clone is needed.

## Model failures and page facts
Lines: 266-351
ModelFailureWire pairs a ModelFailureKindWire (Unconfigured, Unavailable, Failed) with a message. The kind is a Copy enum, so it duplicates freely. From impls in both directions translate to the kernel's ModelFailure and ModelFailureKind with an exhaustive match, which means adding a kernel variant breaks compilation here until the wire type follows.

PageFactFieldWire lists the four page facts a browser host can read (Hostname, Referrer, ScreenWidth, Href), with matching From impls to PageFactField. PageFactsWire is the answer: an available flag plus the values, where available is false when there is no page and screen_width is an Option.

```mermaid
classDiagram
ModelFailureWire --> ModelFailureKindWire : kind
PageFactsWire --> PageFactFieldWire : answers
```

## IoAnswerWire, the reply
Lines: 353-493
IoAnswerWire is the host's answer, tagged by kind, and the kind must be the one the request calls for. Most variants carry a result of type Settled<T, E>, a type defined elsewhere that holds either a success or a failure, so each answer states its own error type (String, SubstrateFailureWire, ModelFailureWire, OsError, ConnectFailure, DeliverRefusal and others). Some variants carry no result: ServiceCancelled, ServiceDeferred, QueryUnsupported and WriteUnsupported say the host did not or could not run the ask, and GpuHeld returns a ticket.

The enum uses serde with remote = "Self", which generates the derive's serialize and deserialize as plain associated functions on the type. The file then writes the Serialize and Deserialize trait impls by hand and calls those functions. The Deserialize impl goes through deserialize_via_value from orbital_core_base, a helper defined elsewhere, which first reads the input into a JSON value and then decodes it. The impl<'de> lifetime parameter ties the deserializer's input to the data it hands out.

## Progress and resume types
Lines: 495-569
PendingRequestWire names one outstanding request by an id, and IoReplyWire pairs an id with its IoAnswerWire. ServerProgressWire says where a server dispatch stands: Done with an EventResponse, Await with a flight number and the requests to answer, or Queued with a ticket. The host may answer requests in any order and concurrently, then resume the flight. An expect attribute for clippy::large_enum_variant records that the unboxed layout is the public API and is pinned by a test elsewhere.

NextWire reports a queued request the kernel started when its lane freed, as Started or Failed. ResolveProgressWire does the same job for a row-set resolve through a host-answered store, either Done with rows and a total or Await with requests. These three types derive only Serialize, since the kernel sends them and the host never builds them.

The last item is a From impl turning a ServiceCaller reference into a CallerWire, cloning principal and role. The rest of the crate uses this file as the vocabulary of the host boundary: the embed layer builds these values from kernel I/O requests, serializes them for hosts, and parses IoReplyWire values coming back.

```mermaid
sequenceDiagram
Kernel->>Host: Await with requests
Host->>Kernel: IoReplyWire per id
Kernel->>Host: Done with response
```
