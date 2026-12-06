## What this file is for
Lines: 1-53
This file is about answering asks and driving a dispatch on blocking and concurrent hosts. A dispatch is resumable: when it needs the host to do I/O it stops with a list of requests, the host answers, and the kernel resumes. This module holds the answerer for the requests the kernel can serve with ports alone, and the loops that run a dispatch to the end. It sits in the resumable folder of the kernel module and uses super::* for IoRequest, IoAnswer, Progress and related types, which are defined in sibling files such as asks.rs.

The first functions show conditional compilation. os_random fills a buffer from the operating system with getrandom when the std feature is on and the target is not wasm; the other version, selected by a cfg(any(...)) attribute, returns an error saying the host must answer Random. The same pairing appears for fresh_entropy, os_completion_cancelled and answer_os_host. Only one of each pair exists in any build, so the rest of the code calls one name. Errors are plain Strings, built with map_err and format!.

## answer_ports
Lines: 53-142
answer_ports is the public answerer. It takes an optional PortHost and a request and returns an IoAnswer. It is one large match on the tuple (request, host), with a different arm for each request kind and for whether the host exists. Some asks are answered without a host, such as PageFacts, with empty facts, and Prompt, Embed and Tab, which answer with a typed unconfigured or unavailable failure. A Sealed request is answered with an error, since the kernel answers it itself, never a host. Clock reads the current time.

Secret, SecretSet, SecretRotate and the credential store requests use the host's secrets object when a host is present, and answer a NO_PORT_HOST error when none is. Pairs of arms like (Secret, Some(host)) and (Secret, None) show how matching on a tuple of enums keeps each case explicit. The last arm, a wildcard, answers that it is not an HTTP request. Pattern bindings like name and principal borrow from the request.

```mermaid
flowchart LR
A[IoRequest] --> B[answer_ports]
C[PortHost] --> B
B --> D[IoAnswer]
```

## Driving a dispatch
Lines: 144-230
drive_blocking takes a kernel, a Progress and an answer function of type &dyn Fn(&IoRequest) -> IoAnswer. It builds a closure that answers each pending request in order and hands it to drive_with. drive_concurrent, compiled only with the std feature, takes an answerer that is also Sync and calls answer_batch. The dyn Fn + Sync bound lets the closure be shared across threads safely.

answer_batch uses std::thread::scope. Scoped threads may borrow local data, because the scope guarantees they finish before it returns. Each keyed call-service request is spawned on its own thread (EXEC-QUEUE-8); the rest are answered in order on the calling thread, with a debug log of the time taken. Results are joined back in request order, and a panic in an answerer becomes an error answer. drive_with is the loop: on Progress::Done it returns the outcomes; on Await it enters an answer context, serves the requests, drops the guards, and calls kernel.resume, which returns the next Progress.

## Accepting replies and committing rows
Lines: 232-289
accept_replies checks host replies against the pending requests and produces Exchange values the replayed step is served from. It prepares a vector of Option answers, one per pending request. For each reply it finds the request by id, and returns a ResumeError for an unknown id, a duplicate, or an answer of the wrong kind, as decided by IoAnswer::answers. The check closure may rewrite an answer. Finally it zips pending requests with answers and collects into a Result<Vec<Exchange>, ResumeError>, which fails on the first missing answer.

commit_on implements the compare-and-commit of EXEC-STORE-5. It reads each row's current version and returns Ok(false) when any differs from the expected one. Otherwise it builds write operations, upsert or delete, from the commit rows, skipping Keep, and applies them with write_batch as one atomic batch. A match over the Option and Result returned by the source gives four outcomes, including an error when the source cannot commit atomically. The rest of the kernel calls these functions from the resume and host-answer paths; the types are defined in other files of this folder.
