## What this file is for
Lines: 1-17
This module is the host half of the program/dispatch operation (rule EXEC-AGENT-1). When a model that calls tools asks the kernel to dispatch an event, the host performs the dispatch as the dispatch's viewer and uses this file to turn the resulting EventResponse into the answer the model reads. The header says it is the twin of dispatchOutcomeOf in the TypeScript core package, and a shared corpus of test vectors pins both.

The imports bring in EventResponse, the kernel's Value and ValueMap, and a pub use that re-exports inputs_reads, plan_inputs and InputsReads from orbital_core_base, so users of this module reach them here. The cfg not std line supplies the prelude for builds without std. spelled is a small generic function with the bound T: serde::Serialize: it serializes a value to JSON and returns the string form, or an empty string, so enum codes can be printed by their wire spelling.

## Turning a response into a failure or an outcome
Lines: 19-86
dispatch_failure takes a reference to an EventResponse and returns Option<String>: Some with a reason when the dispatch did not take effect, None when it did. It checks, in order, non empty rejections (joined codes), a failed guard, a false success flag with its error or a default text, the first failed effect result, and finally a response that did not transition. The if let and filter combinations and the flatten over an optional list are the idioms to note: flatten on an Option of a list yields nothing when it is absent.

dispatch_outcome builds the answer as a Value object. On failure it holds ok false and an error text. On success it holds ok true and an emitted array, each entry carrying the event name and the payload when one exists. Because it borrows the response, the caller keeps the response afterwards.

```mermaid
flowchart LR
A[EventResponse] --> B[dispatch_failure]
B -->|Some reason| C[ok false]
B -->|None| D[ok true with emitted]
```

## Shaping program answers
Lines: 88-120
program_answer decides how a program operation's answer is read, whether it arrived in place or deferred. For every op other than program/dispatch, for a single object argument (an inbound delivery) and for a request whose options set wire to true, the answer passes through as raw. Otherwise it decodes the host's answer into an EventResponse with from_value and maps a decode error into a SubstrateFailure using map_err, then returns dispatch_outcome. The question mark operator returns the error early. SubstrateFailure is defined in the effects executor, elsewhere.

completion_result wraps a successful value as an object with one key, result, and says explicitly that no text copy rides along. failure_payload builds an error object, adding errors only when the failure holds some.

## Guest and no host failures
Lines: 122-158
guest_failure builds a SubstrateFailure for a refused or failed guest dispatch, taking an OsErrorKind and message: impl Into<String>, so callers may pass a string slice or a String. It records one typed issue with kind and message. no_host_failure makes the same shape with kind unavailable, for an ask the kernel found no host for (EXEC-STEP-7), matching the spelling used by a host's own refusal (EXEC-DIST-13). guest_failure_kind reads the first issue's kind from a slice. guest_failure_payload builds the completion payload with error, an optional kind and the errors list, so a coded refusal such as SESSION_ENDED reaches the asker.

```mermaid
flowchart LR
A[guest_failure] --> B[SubstrateFailure]
C[no_host_failure] --> B
B --> D[guest_failure_payload]
```

## Tests and how the crate uses the file
Lines: 160-243
The tests module loads a shared JSON corpus with include_str!, which embeds a file in the binary at compile time. norm normalizes numbers so whole floats compare as integers. The first test runs every shared vector through dispatch_outcome and expects at least ten, which pins the failure ladder. The second shapes answers for an event request, a declared input, a wire request, an inbound delivery, another op, a host that answers no event response, and a response whose numbers arrive as 1.0. The third is a control showing a clean response is not reported as a failure.

Elsewhere in the crate, the host layer calls these functions when it completes program and guest asks, so every host builds the same payloads.
