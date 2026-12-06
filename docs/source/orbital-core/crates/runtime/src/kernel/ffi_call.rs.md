## What this file is for
Lines: 1-30

This file implements the ffi/call operation of the kernel. The header says the kernel checks every call against the signature its orbital was granted, reads the bytes of pointer arguments from its own memory, and gives the host only plain values and bytes. The result for writable pointers is written back into kernel memory here.

It is an extra impl block for RuntimeKernel in a child module, with use super::star. Three free functions sit at the top. invalid builds an OsError of kind Invalid from anything that converts into a String, using the generic bound impl Into of String. signature_text renders a granted FfiSignature as text like (f64, u64) -> void, matching on FfiRet with Void and Scalar arms. buffer_bytes turns a returned buffer into a Vec of u8, accepting either a Bytes value or a base64 string a journaled answer carries, and returns Option.

```mermaid
flowchart LR
A[signature_text] --> B[ffi_os]
C[buffer_bytes] --> B
D[invalid] --> B
```

## Answering an ffi call
Lines: 32-79

ffi_os takes an OsOp, the argument values, an optional host key, principal and orbital, and returns Option of Result. It returns None unless the op is FfiCall, so other families fall through. The body is a local closure named run that returns a Result, which lets the question-mark operator be used inside and the error be rewrapped once at the end.

Inside, it requires the library and symbol as strings with let-else, reads the grants through a lock, finds the signature for that orbital and turns a missing one into a Denied error, and requires a list of arguments. It calls ffi_marshal, builds the ask of library, symbol, signature text and marshalled values, and calls self.io.os, which is the journaled host ask, so a replay uses the recorded answer and never calls C again.

When the call has mutable pointers and the answer has a buffers array, the counts must match; each buffer is decoded and ffi_write_back, defined elsewhere, stores the bytes into the borrowed block. Finally map_err prefixes any error message with the op name.

```mermaid
sequenceDiagram
participant R as Run
participant G as Grants
participant H as Host
participant M as Memory
R->>G: find signature
R->>H: ask with bytes
H->>R: answer buffers
R->>M: write back
```

## Marshalling arguments
Lines: 81-111

ffi_marshal checks the argument count against the signature, then walks the parameters with zip and enumerate. For a Num type it checks the value fits the width and pushes an Int for integer widths or a Number for floats. For Ptr and MutPtr it calls borrow_bytes, defined elsewhere, reads the bytes, records the value for mutable pointers, and pushes the bytes as a value. It returns both lists as a tuple.

## How the crate uses it
Lines: 112-112

The kernel's operating system operation routing calls ffi_os with the op, and this file is the only place that knows ffi signatures and write back. The host side is outside this file.
