## What this file is for
Lines: 1-46

This file holds the conversions between the I/O wire types that cross a host boundary and the kernel's own ask and answer types. It is a child of the wire module, declared there as a private module named io_convert, and it starts with a glob import of super, so it sees every wire type and the imports of its parent.

Every conversion is an impl of the standard From trait. From is the conversion trait: implementing From for a type gives a free Into in the other direction, and callers write value.into() or Type::from(value). The first impl turns a CallerWire into a ServiceCaller by moving the two fields. The next two convert between CallSite and CallSiteWire. Going to the wire, the entity id is dropped when it equals the runtime singleton constant, using the bool then method to produce an Option; coming back, unwrap_or_else restores the singleton. That is the rule the call site test file checks.

## IoRequestWire into IoRequest
Lines: 48-176

The impl From of IoRequestWire for IoRequest is one large match, taking the wire value by ownership. Each arm names a wire variant and builds the kernel variant of the same name, using struct field shorthand because the names agree. Reading rows, listing rows, querying with a projection, writing batches, committing rows, creating, writing and deleting rows all pass their fields straight through.

Some arms convert nested parts. A call service arm turns an optional caller into a ServiceCaller and an optional site into a CallSite with Option::map. The page facts arm maps each field with into_iter, map and collect. Secret values come in as SecretText wrappers and leave as plain secrets through into_inner, so the wire type can keep the text from being printed in logs. A Gpu request becomes an Os request with no args, site or principal. The Credential arms handle status, forget, connect, store list, read, write, remove, rotate and mode. The connect arm boxes the converted grant. A Guest arm sets the kernel field with Default.

Because the match has no wildcard arm, adding a variant to the wire enum is a compile error until this file handles it, which is the point of matching exhaustively.

```mermaid
flowchart LR
A[IoRequestWire] -->|From| B[IoRequest]
C[IoRequest ref] -->|From| A
D[CallSiteWire] -->|From| E[CallSite]
```

## IoRequest into IoRequestWire
Lines: 178-342

The reverse conversion implements From of a reference to IoRequest for IoRequestWire. It takes a borrow, so every owned field is cloned, which is why the arms are full of clone calls. A Copy value such as the projection flag or the operation is dereferenced instead, and a list of page fact fields uses iter, copied, map and collect. Secret values are wrapped in SecretText::new.

One arm is special: a GuestOpen request has no wire form of its own and is sent as a Substrate request with the operation name program/open. The Guest arm ignores the kernel field with a trailing dot dot. A From impl for a reference to PendingRequest builds a PendingRequestWire from the raw request id and the converted request.

## Answers in both directions
Lines: 344-544

From of a reference to IoAnswer for IoAnswerWire converts each answer variant. Most arms clone a Result and call into, which uses the Settled type's From impl to turn a Result into the wire enum. Others reshape the success or error first with map and map_err: Rows turn shared Arc rows into plain values, Substrate turns a failure into a SubstrateFailureWire, and PageFacts and Prompt convert their errors. Random bytes are base64 encoded into a SecretText. Os values are exposed from a secret wrapper.

The opposite impl, From of IoAnswerWire for IoAnswer, goes the other way. The Rows arm wraps each value in an Arc. Random decodes base64 with and_then and map_err, producing a message that says the text is not base64 on failure. A GpuHeld answer maps to an Invalid OsError saying the gpu answer reached a kernel that does not hold it, since only the client gpu holder can complete a held ticket. Both matches are exhaustive.

```mermaid
sequenceDiagram
Host->>IoAnswerWire: JSON answer
IoAnswerWire->>IoAnswer: From
IoAnswer->>Kernel: resume ask
Kernel->>IoRequest: ask
IoRequest->>IoRequestWire: From
```

## IoReply and how the crate uses it
Lines: 546-553

The last impl converts an IoReplyWire into an IoReply by rebuilding the request id with RequestId::from_raw and converting the answer with into. Together with the pending request conversion above, this lets a host see a pending ask as plain data, with the raw id, and answer by id.

The embed layer, defined elsewhere, calls these conversions at the host boundary: it turns kernel asks into wire values to serialize and turns the host's JSON answers back into kernel answers. The wire types themselves live in the io_wire module, which is not part of this file.
