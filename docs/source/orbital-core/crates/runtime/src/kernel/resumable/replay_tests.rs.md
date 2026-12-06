## What this file is for
Lines: 1-62
This is the largest test module of the resumable dispatch code, compiled only under cfg(test). It pins down the replay rules: a step that asks the host for something is run again once the answers are in, and each answer must be taken from the journal in a safe, deterministic way.

The first helpers build a PendingRequest for a service call, with an id and an optional key. widest_overlap calls answer_batch with a closure that bumps an atomic counter, sleeps for 60 milliseconds, and drops the counter, recording the highest number of overlapping calls. Atomics with SeqCst ordering let several threads update shared counters safely without a lock.

The first tests show keyed calls of one step are answered at the same time but their replies come back in request order, unkeyed calls run one at a time, and a closure that panics becomes a failed call rather than crashing the host.

```mermaid
flowchart LR
A[answer_batch] -->|keyed| B[parallel]
A -->|unkeyed| C[one at a time]
B --> D[replies in order]
C --> D
```

## Secrets, randomness and the clock
Lines: 64-165
Vaulted is a unit struct that implements the SecretSource trait with one required method. A trait impl for a unit struct is a cheap stand-in for a real secret store. One test builds a journal with a secret ask and a SecretSet, formats it with the debug format, and asserts the secret text never appears while the names do, so secrets stay hidden from logs. A second test does the same for a CredentialGrant holding a code and a verifier.

The random test draws 32 bytes twice from answer_ports and checks they differ, have the right length and are not all zero. Pinned clock tests build a closure inside an Arc as a DispatchClock, and show a pinned clock answers without asking the host, while an unpinned port leaves an IoRequest::Clock pending. The random replay test shows a recorded random ask is replayed without asking again, but a changed byte count diverges.

## OS asks and call sites
Lines: 167-312
os_ask and os_ok build an OS request and a successful answer carrying bytes in an object. The tests show an OS ask is journaled and replayed, that changing the path, the operation or the key causes a Diverged error, and that a failure answer replays as the same failure. They also check the answers method: an OS ask may be answered only by an OS answer or a cancel.

Call site tests show only a streaming OS ask carries the CallSite, and a keyed Wait under a declared completion route carries it too, while controls without a key or a route do not. The let-else patterns pull the site out of the pending list. Further tests show ServiceDeferred may answer a keyed wait or finite file operation that has a site, and a deferred answer returns Null with the Deferred verdict, which take_call_verdict reads once.

## Secrets per principal and keyed calls
Lines: 314-482
A secret ask for another principal diverges from the recorded one. PerUser implements SecretSource with three methods and a match on the principal: none uses the app secret, u1 gets one value, others get None. The credential test checks a blocking PortHost answers per principal, and that without a host the answer is the NO_PORT_HOST error. Vaulted, which only implements the default, keeps no user credentials, showing the trait's default methods fail closed.

The keyed call tests are the core of replay. Keyed calls are all pending in issue order and return Null with the Deferred verdict. An unkeyed ask is the single pending request and withholds every later ask. A keyed call is served its answer by key whatever order the journal holds, and a keyed call whose request changed diverges.

```mermaid
stateDiagram-v2
[*] --> Pending : no journal answer
Pending --> Answered : reply arrives
Answered --> [*]
Pending --> Diverged : request changed
```

## Duplicate keys, cancel and replies
Lines: 484-625
A key used twice in one step gives a visible error with the text already used by another call, and the first call stands. Cancelling a pending keyed call removes only that request, and cancelling an unknown key becomes its own ask to the host. A cancelled call replays without diverging.

accept_replies takes the pending requests, the replies in any order, and a closure that adapts each answer, and returns exchanges in issue order. The tests try five permutations and compare results. The refusal test shows ResumeError variants Unanswered, Unknown and Duplicate, each carrying a request id. Last, a keyed OS getenv may stay pending when answered deferred, but an unkeyed one gets WrongKind.

## Sealed operators and divergence messages
Lines: 627-801
Sealed operators compute with fresh entropy and journal only their output. seed_of builds a 32 byte seed, ecdh_peer builds a P-256 public key, and ecdh_compute returns a closure that counts its runs and performs an ephemeral key exchange. The returned impl FnMut shows a function returning a closure type with impl Trait.

The main test runs a sealed step once, then checks the journal holds one Sealed exchange, that no form of the seed or private scalar (raw, hex, base64 or debug) appears in it, and that a replay on a port whose entropy source fails returns the recorded output without running the operator again. Other tests check two runs draw different entropy, and that changed operands diverge.

The last tests carry the gap code G-ORB-565. When a replayed step diverges, later asks keep returning a message that names the divergence with the text the replayed step asked for, and a plain withheld ask without divergence keeps the awaiting host string.

Nothing outside the test build uses this file; it documents the behavior of the ask, replay and answer code in sibling files.
