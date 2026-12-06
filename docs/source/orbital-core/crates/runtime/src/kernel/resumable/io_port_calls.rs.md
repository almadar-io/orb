## What this file is for
Lines: 1-6
This file is one of the pieces that make up IoPort, the kernel's door to its host. It is a child module of the resumable module, and it pulls everything in with a glob import from the parent. It holds the methods of IoPort that ask the host for services, substrate work, streams, secrets, credentials, guests and cross-unit deliveries.

The shape is always the same: the kernel builds an IoRequest, asks the host through the ask method, and turns whatever comes back into a result. The type that owns the ask method and the request and answer enums are defined elsewhere in the resumable module and in the runtime crate.

## Row write batches
Lines: 7-181
local_writes handles a RowWriteBatch when some operations touch kernel-owned runtime rows. It counts the operations whose entity is local, returns None if there are none, and refuses a batch that mixes local rows with host-store rows. It returns an Option of a Result, so the caller can tell not mine from failed. In direct mode it writes into the kernel's own memory; otherwise it asks the host.

commit_writes runs the batch locally against tables read from the store, then sends the before and after of every touched row as a compare-and-commit. The loop retries up to three times when the host says false, meaning a row changed underneath. The match on the pair of before and after values picks Delete, Keep or Put for each row, which shows pattern matching with guards on tuples.

push_writes decides whether a batch can be pushed down to the store. It reads the capabilities the host declared behind a read lock, checks each operation against conditional, atomic batch, stop run and guard support, and emits a notice when it falls back. Rekey batches are stricter: a refusal is an error instead of a quiet fallback.

```mermaid
flowchart LR
A[push_writes] -->|all commit| B[commit_writes]
A -->|ask host| C[WriteRows]
A -->|unsupported| D[fallback]
B --> E[CommitRows]
```

## Policy echo check and ServiceHandler
Lines: 183-255
echo_checked is a free function visible to the parent module. It takes a query and the page the host returned, and fails if any row does not match the query's read policy. A host adapter therefore cannot show a viewer more than the policy allows. It logs through tracing with a namespace constant from the base crate.

The ServiceHandler trait is implemented for IoPort. A trait implementation lets IoPort stand wherever a service handler is expected. The call method asks the host, and the Asked enum has the variants Direct, Answer and Withheld. Direct falls back to a locally held handler, an answer is passed through, and cancelled or deferred answers record a verdict in a mutex before returning. The cancel method first withdraws a pending call, then asks the host.

## Model, tab, secret and OS asks
Lines: 257-421
The next impl block holds one method per kind of ask: page_facts, prompt, embed, tab, secret, store_secret and rotate_secret. They share one structure, a match on the Asked value where each arm is either a fallback error, the host's typed answer, or the withheld error. The model asks return a ModelFailure carrying a kind, and the tab ask a TabFailure, so errors stay typed rather than plain strings. Closures such as the one given to ask build the request lazily, which means nothing is built when the ask is not sent.

The os method sends an OS operation and unwraps the answer from a Secret wrapper. A streaming operation, or a keyed one that defers its completion under a declared route, carries the call site, which os_site computes. clock uses a local clock closure when one is set and asks the host otherwise.

```mermaid
sequenceDiagram
participant K as Kernel
participant P as IoPort
participant H as Host
K->>P: os op
P->>H: IoRequest Os
H->>P: IoAnswer
P->>K: Result
```

## Random, credential asks and guests
Lines: 413-588
random and the credential family follow: credential_status, forget, connect, store list, env tails, store read, write, remove, rotate and mode read and write. Each is a thin wrapper that maps one IoRequest variant to one IoAnswer variant. Secret values are wrapped in the Secret type and unwrapped with into_inner only at the last moment, which keeps them out of logs.

keyed_call tells whether a call carries a key and a declared route. guest_open and guest handle program open and guest dispatch. Keyed, the host answers deferred and the result later arrives as an event, giving Ok(None). Unkeyed, the host answers in place, giving Ok(Some(answer)). The match arms use guards on the keyed flag to choose between the two.

## Deliveries and the substrate handler
Lines: 590-641
deliver sends one cross-unit Envelope. Without a router, the delivery is refused as down so the emitter sees the failure. The result is the DeliverAsk enum: either an answer or Suspended, meaning the step is parked until the host answers. NO_PORT_HOST is the shared error message used throughout the file.

SubstrateHandler is implemented for IoPort with a single run method that asks the host with op and args. Direct falls back to a held substrate handler, a deferred answer records a DeferredCall, and anything else becomes a SubstrateFailure.

The rest of the resumable module calls these methods from the evaluator's port seams; the definitions of IoPort, IoRequest and IoAnswer live in sibling files.
