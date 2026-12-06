## What this file is for
Lines: 1-9
This file implements the host's on-device model and embedder behind one contract, for the effects browser/prompt and browser/embed. The header says it is shared by the interpreter's EffectExecutor and the kernel host's answerRequest. A host with no port fails as unconfigured, a model that cannot answer now fails as unavailable, and one that errors fails as failed.

It imports the OnDeviceFailureKind, OnDeviceFailurePayload and OnDeviceModelPorts types from the core package. Two exported constants hold the messages for a missing model and a missing embedder.

## The failure error
Lines: 11-26
OnDeviceModelFailure extends Error. It has two readonly fields, kind and payload. The constructor takes the kind, a message and a key that is a string or null, calls super, sets the name, and builds the payload with error, kind and key, which is what the failure route receives. failureMessage is a private helper that takes an unknown value and returns the message when it is an Error, else the string form; unknown forces a check before use.

```mermaid
classDiagram
Error <|-- OnDeviceModelFailure
OnDeviceModelFailure --> OnDeviceFailurePayload : payload
```

## Prompting
Lines: 28-54
promptOnDevice is an async function. It takes optional ports, the text, the schema text, a key and an optional abort signal. It reads the model with optional chaining and throws unconfigured if there is none. It parses the schema text with JSON.parse into an unknown value, checks that it is a non-null, non-array object, and throws a failed error otherwise. A try and catch without a binding handles the parse failure.

Then it asks the model for its availability. Anything other than available throws unavailable with the state in the message. Otherwise it awaits the model's prompt with the schema and signal. The outer catch rethrows its own failure type and wraps any other error as failed, so callers see one error type.

## Embedding
Lines: 56-71
embedOnDevice returns one vector per text, in input order, as an array of number arrays. An empty list is answered at once without asking the embedder. A missing embedder throws unconfigured. Otherwise it calls embed with a copy of the texts, made with the spread operator to turn the readonly array into a mutable one, and wraps any error as failed.

```mermaid
flowchart LR
A[promptOnDevice] --> C[OnDeviceModelFailure]
B[embedOnDevice] --> C
D[OnDeviceModelPorts] --> A
D --> B
```

## How the crate uses it
Lines: 71-71
The package index re-exports it. The effect executor and the kernel host, defined elsewhere, call these two functions and route a thrown OnDeviceModelFailure to the program's failure handler.
