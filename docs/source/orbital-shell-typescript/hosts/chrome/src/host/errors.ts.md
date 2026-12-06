## The port error
Lines: 1-14
This file defines the error type that the Chrome host's raw ports throw. ChromePortErrorCode is a union of four strings: CANCELLED, TIMEOUT_ERROR, MODEL_UNAVAILABLE and AUTH_ERROR. ChromePortError is a class that extends Error. It has two readonly fields, code and details, where details is a record of string keys to numbers, and the comment says it carries the numbers a message names.

The constructor takes a message, a code and an optional details object that defaults to an empty one. It calls super with the message, which sets up the Error base, sets the name to ChromePortError so logs identify it, and assigns the fields. Subclassing Error and adding a closed code lets callers branch on a code instead of reading message text.

```mermaid
classDiagram
Error <|-- ChromePortError
ChromePortError --> ChromePortErrorCode : code
```

## Abort helpers
Lines: 15-23
isAborted takes an AbortSignal or undefined and returns true only if the signal exists and its aborted flag is set. cancelled builds a ChromePortError with the message The call was cancelled and the code CANCELLED. Both are small helpers the other ports share, so the way a cancelled call looks is defined once.

```mermaid
flowchart LR
A[AbortSignal] --> B[isAborted]
B -->|true| C[cancelled]
C --> D[ChromePortError]
```

prompt.ts and embedder.ts in this folder import ChromePortError, isAborted and cancelled. The host index re-exports ChromePortError and its code type so the rest of the extension can recognize these errors.
