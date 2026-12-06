## What this file is for
Lines: 1-14
This tiny file defines one error class, TraitMountError, in the client folder of the TypeScript shell's kernel package. Its comment says it marks a failure when a mount seed's lifecycle dispatch threw, naming the trait and the event while keeping the original message.

## The TraitMountError class
Lines: 1-14
The class extends the built-in Error. It declares three readonly public fields: trait and event, both strings, and original, an Error. Readonly means the compiler refuses reassignment after the constructor runs.

The constructor takes the trait name, the event name and the original error. It calls super with the original message, so the new error reads the same as the cause. It then sets the name property to TraitMountError, which makes the error identifiable in logs and in checks of the name, and stores the three values. This is the wrapping pattern for error handling: keep the cause intact and add context the caller can read as typed fields.

```mermaid
classDiagram
Error <|-- TraitMountError
TraitMountError --> Error : original
```

## How the crate uses it
Lines: 14-14
Whichever client code mounts traits and dispatches their initial events catches the failure and throws this error so a caller learns which trait and event failed. The mount code is defined elsewhere and not shown in this file.
