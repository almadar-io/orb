## What this file is for
Lines: 1-18

This file holds the one sans-I/O driver loop of the runtime. A protocol driver, with TLS as the example in the module comment, is a pure step machine. It starts with a DriverStep, and every DriverAnswer fed back into it yields the next step. The function drive answers each ask through the kernel's journaled IoPort wrappers, one send or read per ask. Because every exchange is journaled, replaying the journal replays the driver.

The imports show the pieces. serde supplies Serialize and Deserialize. Settled is a wire type for results, IoPort comes from the resumable module, and codec, SecretScope, OsError, OsOp, Secret, SecretText, TabAsk, TabFailure and Value come from the base crate. All of those are defined elsewhere.

## Asks, answers and steps
Lines: 19-75

DriverAsk is an enum with one variant per thing a driver can need from its host: Secret, SecretSet, SecretRotate, Random, Clock, Os and Tab. Each variant carries named fields, and each maps onto one journaled IoPort method. Secret values are wrapped in the Secret type, so they are not printed by accident. An enum models a closed set of cases, and a match on it must handle every one.

DriverAnswer has a variant for each ask, and each carries a Result. The success and error types differ by ask: a secret lookup gives an Option of a secret or a String error, the clock gives an i64, and Os gives a Value or an OsError. DriverStep is the pair of outcomes for the driver: Ask with a DriverAsk, or Done with a Result whose success and failure payloads are both Values.

```mermaid
stateDiagram-v2
[*] --> Ask
Ask --> Answered : host answers
Answered --> Ask : resume
Answered --> Done : resume
Done --> [*]
```

## Wire forms for serialization
Lines: 77-312

The asks, answers and steps must cross a wire, so the file defines private wire enums: DriverAskWire, DriverAnswerWire and DriverStepWire. They derive Serialize and Deserialize with serde attributes. The tag attribute makes the variant name a field called kind, and rename_all turns names to camelCase. Field attributes skip the scope when it is the app scope and skip a missing key.

The public types implement the From trait both ways between the real type and its wire form. The conversion into the wire form borrows the original and clones fields, while the conversion back takes the wire value by move. Secrets are wrapped in SecretText on the wire. Random bytes travel as base64 text, encoded in the From impl and decoded in a TryFrom impl, which can fail with a String error.

The Serialize impls delegate by converting to the wire type first. The Deserialize impls deserialize the wire type and convert, using serde::de::Error::custom to turn a String into a deserializer error. This pattern keeps the public enum free of serde attributes and the wire format in one place. The generic bounds, such as S: serde::Serializer, are the standard serde signatures.

```mermaid
flowchart LR
A[DriverAsk] -->|From| B[DriverAskWire]
B --> C[serde]
C --> B
B -->|From| A
```

## The Driver trait and drive
Lines: 314-382

Driver is a one-method trait: resume takes a mutable self and an answer, and returns the next step. The constructor, the comment says, yields the first step. DriveContext is a Copy struct of optional string references with a lifetime parameter, naming the signed-in principal, the call key and the orbital whose grants answer os asks. DriveEnd is an enum for how the loop stopped: Done with the driver's result, or AwaitingHost when an ask has no answer yet.

The drive function is generic over D with the bound Driver. It is crate-visible, and it takes the IoPort by shared reference and the driver by mutable reference. A local closure called owner maps a secret scope to who owns the secret. The app scope has no owner, and the user scope needs the principal, with an error of nobody is signed in when there is none.

The loop matches the step. A Done step returns at once. An Ask step is matched again by variant and sent to the corresponding IoPort method, such as secret, store_secret, rotate_secret, random, clock, os or tab. Then it checks whether the port is suspended. If the host has not answered, the answer is garbage, so it returns AwaitingHost. Otherwise it resumes the driver with the answer to get the next step.

```mermaid
sequenceDiagram
participant L as drive
participant D as Driver
participant I as IoPort
L->>I: ask
I-->>L: answer
L->>D: resume
D-->>L: next step
```

## The tests
Lines: 384-516

The tests define a toy driver. Toy holds a Phase enum, Sent or Received. Its start function returns the driver and an Os send ask, and its resume method matches on the phase and the answer as a tuple. It moves from sending to receiving, finishes with the reply, or finishes with a failure on an error or an unexpected answer.

A helper builds a journal Exchange pairing an IoRequest with an IoAnswer. The run helper creates an IoPort with a HostAnswered handler, replays the journal through run_step, and returns the end and the pending requests. The three tests check a complete send then receive, that an unanswered ask suspends with exactly one pending ask, and, as a control, that a refused ask finishes with the failure value.

The drive function is used by the TLS driver and the other protocol drivers of the crate. Those callers are defined elsewhere, and this file is the common loop that they share.
