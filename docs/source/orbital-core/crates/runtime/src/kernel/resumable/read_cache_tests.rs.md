## What this file is for
Lines: 1-18
This is a test-only module of the resumable dispatch code, compiled only under cfg(test) from the module root. It checks the read cache: a dispatch asks the host for a row once, and later reads use the answer.

The helpers build the scene. port returns an IoPort built with a HostAnswered host, meaning the answers come from the journal. row builds a Value from a JSON object by calling from_json_value on a serde_json::json! macro result. read builds an IoRequest::ReadRow for entity T. read_answer pairs that request with a Row answer, forming an Exchange.

## The tests
Lines: 20-57
Each test is a plain function marked with the test attribute. run_step takes a journal of recorded exchanges and a closure that performs reads, and returns the closure's result with a StepEnd describing what the step left behind. The closure is the step body replayed against the journal.

The first test reads the same row twice and asserts both calls succeed and no request is pending. The pattern match with matches! checks the tuple shape, and the format argument prints the value if the assertion fails. The second test feeds the first step's cache into run_step_reading, then checks only the new row 2 is pending. The control test shows a write to the entity clears the cache, so the next read asks again. The last test shows a step that stops for the host keeps none of its reads, so the cache is empty.

```mermaid
sequenceDiagram
participant T as Test
participant P as IoPort
participant J as Journal
T->>P: run_step
P->>J: claim answer
P->>T: StepEnd
```

## How the crate uses it
Lines: 57-57
Nothing outside the test build uses this file. It pins down the cache rules that the IoPort find and write methods in io_port_rows implement.
