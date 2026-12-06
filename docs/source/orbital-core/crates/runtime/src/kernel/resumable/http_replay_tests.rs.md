## What this file is for
Lines: 1-31
This file tests the replay machinery of resumable dispatches: how asks to the host are batched, journaled, replayed and checked. A step runs, stops at its first unanswered ask, and later replays with the recorded answers. The module has no doc comment and starts with use super::*, so it borrows answer_batch, IoPort, Exchange, IoRequest and the rest from the resumable module. It uses Duration and atomic counters from std.

The helper call builds a PendingRequest with a CallService request, optionally keyed. widest_overlap runs answer_batch with a closure that increments an atomic in-flight counter, tracks the maximum with fetch_max, sleeps, and decrements. Atomics let several threads update a counter without a lock, and SeqCst is the strongest memory ordering.

## Batching and secrets
Lines: 32-141
The first tests check that keyed calls of one step are answered at the same time and in request order, that unkeyed calls are answered one at a time, and that a panicking answerer becomes a failed call and not a crashed host. The panic is turned into an error answer by the join handling in answer_batch.

The helpers get, port, Canned and Vaulted set up an HttpRequest, an IoPort built over HostAnswered, a Transport that returns a fixed response, and a SecretSource. Canned and Vaulted implement traits, defined elsewhere, with one method each. One test builds requests and answers that contain a secret string in a header, the URL, the body and a set-cookie header, formats the journal with Debug, and asserts the secret never appears while names, headers and the URL still do. This checks that Debug of requests, answers and journals redacts credentials.

```mermaid
flowchart LR
A[answer_batch] --> B[keyed threads]
A --> C[unkeyed in order]
B --> D[replies in order]
C --> D
```

## Random, clock and os asks
Lines: 143-257
A blocking random answer is fresh CSPRNG output of the right length and not all zeros. A pinned dispatch clock answers the clock ask without asking the host, and without it the ask goes to the host as a pending request. A random ask is journaled and replayed without asking again, and a replay that asks for a different size is flagged as diverged. IoPort::run_step takes a recorded journal and a closure and returns the result with an end record that lists pending requests and any divergence.

The os tests use helper functions os_ask and os_ok. They check that an os ask replays from its journal, that a changed path, op or key diverges, that a failure answer replays as the same failure, which kinds of answer are valid for an os ask, and that only a streaming os ask carries the call site, using a slice pattern in let else to destructure the single pending request.

## Deferred os asks and secrets by principal
Lines: 259-345
A keyed wait under a completion route carries the call site, and the controls do not. IoAnswer::ServiceDeferred is valid only for keyed asks with a site. A deferred wait returns Null with the Deferred verdict, and take_call_verdict reads and clears it. The native answerer is reached through answer_http, which denies an os ask when no host is given. A secret ask for another principal, or none, diverges from the recorded one.

## Credentials and keyed calls
Lines: 347-571
PerUser is a SecretSource with different answers per principal, overriding secret_of and forget_of, and the test checks credential status and forget per principal through an HttpHost. A default source keeps no user credentials. Then the keyed call tests: keyed calls are all pending in issue order and each returns a deferred value; an unkeyed ask is the one pending request and withholds every later ask, using the AWAITING_HOST message; a keyed call is served its answer by key whatever order the journal holds; a changed request diverges; a key used twice is a visible error; and cancelling a pending keyed call removes only that request.

## Accepting replies
Lines: 572-651
The last tests check accept_replies: replies in any order become the same exchanges in issue order, tested over several permutations; replies that do not fit are refused by kind with Unanswered, Unknown or Duplicate; and a keyed os or http ask may be left pending while an unkeyed one may not. The code under test lives in answer.rs, asks.rs and the I/O port module of this folder.
