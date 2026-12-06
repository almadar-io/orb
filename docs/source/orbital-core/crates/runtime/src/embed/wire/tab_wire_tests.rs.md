## What this file is for
Lines: 1-4
This is a test file for the wire encoding of browser tab asks. It is included from the wire module, so use super::* brings in IoRequest, IoAnswer, IoRequestWire, IoAnswerWire and Value from there. It adds from_json_value from orbital_core_base and the tab types TabAsk, TabCommand, TabFailure and TabFailureKind, which are defined elsewhere.

## The request test
Lines: 5-30
The first test builds an IoRequest::Tab with a command to click element el-1 of tab 4 and a key. It converts it to the wire type with IoRequestWire::from on a reference, serializes with serde_json::to_value, and compares against an exact JSON literal made with the json! macro. The literal shows the shape a browser host reads: kind tab, a nested ask and command each tagged by kind, camelCase elementId, and no text key because it is None and skipped. It then parses the JSON back and converts to the kernel type, asserting equality with the original, which is a round trip check. The expect calls turn an unexpected Err into a test failure with a message.

```mermaid
flowchart LR
A[IoRequest] --> B[IoRequestWire]
B --> C[JSON value]
C --> D[IoRequestWire again]
D --> E[IoRequest again]
```

## The answer test
Lines: 32-44
The second test loops over an array holding a success answer, Ok(Value::Bool(true)), and a failure, Err with a TabFailure of kind NotReady. Each answer is converted to IoAnswerWire, serialized, parsed back and compared, so both outcomes of the Result survive the wire. A last assertion pins the failure JSON for the NotFound kind: kind tab, then a result holding an error with a kebab-case kind not-found and the message. The rest of the crate relies on these shapes staying fixed, since browser hosts written in TypeScript parse exactly this JSON.

```mermaid
sequenceDiagram
Test->>IoAnswerWire: from IoAnswer
IoAnswerWire->>Test: JSON value
Test->>IoAnswerWire: parse back
```
