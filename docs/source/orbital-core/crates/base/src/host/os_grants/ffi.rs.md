## What this file is for
Lines: 1-18
This file defines the ffi grant in the os_grants module of the host part of the base crate of orbital-core. A grant names a foreign library, a symbol inside it and the C signature the program may call it with. Anything not granted is refused. The line use super::star imports the shared names, including OsGrants, Serialize and Deserialize.

FfiGrant is a struct with three strings: library, symbol and signature. The library string is handed to the host's loader verbatim. The derive line gives Debug, Clone, PartialEq, Eq and the serde traits, and the serde attribute deny_unknown_fields makes deserialization fail if a field is misspelled, which is a safe default for a security grant. The cfg_attr line adds a TypeScript export only when that feature is on. FFI_MAX_PARAMS is a constant that caps a signature at eight parameters.

```mermaid
classDiagram
FfiGrant --> FfiSignature : parsed into
FfiSignature --> FfiType : params
FfiSignature --> FfiRet : ret
```

## C types
Lines: 19-64
FfiType is an enum with three variants: Num carrying a NumWidth, which names a fixed-width scalar and is defined in the num_width module, Ptr for a read-only pointer to a mem borrow, and MutPtr for a writable one. A variant that carries data is how Rust writes a tagged union. It derives Hash and Copy, so it can be a map key and passed around freely.

from_name matches the strings ptr and mutptr and passes anything else to NumWidth::from_name, using Option::map to wrap the result in the Num variant. name goes the other way, and is_pointer uses the matches! macro. FfiRet is an enum of Void or a Scalar holding an FfiType, and FfiSignature is a struct of a Vec of parameter types and a return.

## Parsing a signature
Lines: 66-98
parse_ffi_signature reads text of the form parameters in parentheses, an arrow and a return, with whitespace allowed. It returns Result of an FfiSignature or a String. It trims, then uses strip_prefix and split_once, each followed by ok_or_else to turn a None into a descriptive error. The question mark operator returns the error at once.

For each comma-separated piece it parses a type, with a closure that gives a clear error for an empty piece or an unknown name. It checks the parameter count against FFI_MAX_PARAMS, then strips the arrow, and matches the return text. A pointer return is refused inside a match arm with a guard, and an unknown name is an error. Returning scalars only keeps ownership of memory clear across the boundary.

```mermaid
sequenceDiagram
participant Caller
participant parse_ffi_signature
participant FfiType
Caller->>parse_ffi_signature: text
parse_ffi_signature->>FfiType: from_name for each piece
FfiType->>parse_ffi_signature: type or none
parse_ffi_signature->>Caller: FfiSignature or error
```

## Asking the grant set
Lines: 100-110
Two methods are added to OsGrants. ffi_allows says whether a library and symbol are granted, by exact strings, using any. ffi_signature finds the grant and parses its signature, returning None when the grant is missing or its signature does not parse, through and_then and ok.

The entry checks in entries.rs call parse_ffi_signature to report bad signatures, and the host answerer for the ffi call operation, defined elsewhere, uses ffi_allows and ffi_signature to decide whether and how a call may run.
