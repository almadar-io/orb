## What this file is for
Lines: 1-47
This file defines the observability contract of a running app: one structured log line per entry, shaped like Cloud Logging JSON, optionally carrying a record of one call the app made. The header says the logger package writes these lines and a deployment's topology is read back from them.

CallKind is a union of client, server, db, queue and external, and CALL_KINDS is a readonly array listing the same values. Keeping both a union and an array is a common TypeScript pattern: the type checks code at compile time and the array is available at run time. CallRecord is an interface with kind, service, op, durationMs, ok and an optional error. LogContext carries appId and deploymentCommit. LogSeverity is a union with a matching LOG_SEVERITIES array. StructuredLogEntry extends LogContext, so interface inheritance adds the context fields to severity, time, namespace, message, optional data and optional call.

```mermaid
classDiagram
LogContext <|-- StructuredLogEntry
StructuredLogEntry --> CallRecord : call
CallRecord --> CallKind : kind
```

## The runtime guards
Lines: 48-79
isCallKind and isSeverity are private guards that check a string against the constant arrays with some. optionalString accepts undefined or a string.

isCallRecord takes a JsonValue or undefined and returns a type predicate. It rejects non-objects, destructures the fields, checks the kinds, requires a finite non-negative durationMs, a boolean ok and an optional string error, and finally rejects a record where ok is true while an error is present. isStructuredLogEntry checks the object shape, then requires data to be an object when present and call to pass isCallRecord when present. Destructuring pulls fields out of an object in one statement.

The module imports isJsonObject and the JSON types from json.ts. The barrel file index.ts re-exports the types, constants and both guards, so code that reads logs can validate each line without a schema library.

```mermaid
flowchart LR
A[isStructuredLogEntry] --> B[isCallRecord]
A --> C[isSeverity]
B --> D[isCallKind]
```
