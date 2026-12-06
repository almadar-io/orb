## What this file is for
Lines: 1-59
This module is the os effect family at the kernel. It defines the closed set of operations a host can be asked to perform, called OsOp, the error a host answers with, called OsError, and how an os call site is read. The contract is a separate document, and the pure os/path operators are not here because they are evaluator operators. The file sits in the host part of the base crate of orbital-core.

OsShape is a small enum: an operation either answers once, Single, or streams events to its call site's route before its final answer, Stream. OsFamily is an enum of ten families: Fs, Process, Net, Sys, Kv, Dev, Mem, Kernel, Ffi and Gpu. family_of maps each operation to exactly one family with a long match that uses or-patterns, joining many variants with a vertical bar in one arm. The line use OsOp::star inside the function imports every variant so the arms are short. Because a match must be exhaustive, adding a new operation without placing it in a family will not compile.

```mermaid
flowchart LR
A[OsOp] --> B[family_of]
B --> C[OsFamily]
A --> D[OsShape]
```

## The os_ops macro
Lines: 61-224
os_ops is a declarative macro made with macro_rules. Its pattern accepts one or more entries of the form variant name, arrow, a pair of a string literal and a shape identifier, with a trailing comma allowed. The repetition syntax dollar, parenthesis, plus expands the body once per entry. From one list it generates the enum OsOp, with derives for Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize and Deserialize, and a serde rename attribute so each variant serializes as its surface name. It also generates the constant slice ALL, the method name, the method from_name with a match on string literals, and the method shape.

The invocation lists 131 operations: files, processes, network, system information, key-value, devices, memory, the kernel, ffi and gpu. Each pairs a variant with its name and whether it is Single or Stream. Writing the list once keeps the enum, the name table and the shape table from drifting apart. A test further down checks that the count is 131.

```mermaid
flowchart LR
A[os_ops list] --> B[OsOp enum]
A --> C[ALL]
A --> D[name]
A --> E[from_name]
A --> F[shape]
```

## Properties of an operation
Lines: 226-294
A second impl block adds methods that read the operator table, which lives in the language registry. min_args and max_args return Results with LanguageDataError, since the table might not be installed. try_table_entry looks the operation up by name and turns a missing entry into a typed error with ok_or_else. max_args subtracts one from the table's maximum arity because the last parameter is the options envelope. The return type of try_table_entry is a reference with the static lifetime, which means the table entry lives for the life of the program.

runs_on_any_host, is_kv, is_kernel_owned and is_stream are boolean predicates built with the matches! macro. defers_completion says whether a keyed call may end after the dispatch that asked it, with its outcome arriving later as an event; it is true for finite file operations except Cwd and for a named list of blocking operations.

## Errors
Lines: 296-370
OsErrorKind is an enum with variants such as Denied, NotFound, Io, Timeout, Unsupported, Closed, Tls, Borrowed and Crashed. The serde attribute rename_all kebab-case gives the wire spelling. The Crashed variant carries a doc comment comparing it to an Erlang monitor hearing a down message. as_str gives the spelling and from_name is its inverse, written by iterating over an array of every kind and finding the one whose spelling matches. OsError is a struct of a kind and a message, with a constructor that takes impl Into String.

## Envelope and arity
Lines: 372-442
split_envelope separates an os call site's arguments from a trailing envelope object. split_last on a slice gives the last element and the rest, and the pattern in the if let matches the last item only when it is an Object. The object is an envelope only when it is not empty, every key is key or emit, and the positional arguments still satisfy the minimum arity. The result is a tuple of a slice and an optional reference. accepts_arity checks a count against an inclusive range built from the table.

SegmentScope is an enum of App and User for whose credential an os/send segment names. SegmentEncode is an enum of Base64, Uri and Form, with an apply method that calls the codec module. Both have a NAMES associated constant and a from_name function; associated constants are values attached to a type.

```mermaid
flowchart LR
A[split_envelope] --> B[min_args]
C[accepts_arity] --> B
C --> D[max_args]
E[SegmentEncode] --> F[codec functions]
```

## Declared bytes and denials
Lines: 444-491
answer_with_declared_bytes handles a host that answers over JSON. Fields that the operator table declares as bytes arrive as standard base64 text, and the kernel decodes them here. It returns early for a non-object answer, uses let-else with an unreachable macro to take the fields by value, walks the declared fields, and decodes each with base64_decode. A decode failure becomes an Io error, never an empty value.

OsDenials is a tuple struct wrapping a Mutex of a Vec of message and count pairs, deriving Default. note ignores any error that is not Denied, then locks, and uses iter_mut with find to bump the count of a message already seen, or push a new entry. entries returns a clone, so the lock is released at once.

## Credential segments
Lines: 493-555
resolve_credential_segments fills in the data operand of an os/send. The data is a list of segment objects, each with bytes, a credential name, an optional encode and an optional scope. The credential value exists only in the returned operand; the program, the journal and the answer never hold it. The function destructures a tuple of the operation and the second argument in a let-else, so any other operation, or data that is already bytes, is returned unchanged.

Two small closures, invalid and denied, build errors. For each segment it validates the shape, appends the decoded bytes, parses encode and scope, and skips an empty credential name. A user scope needs a signed-in principal or the call is denied. The credential source is an optional reference to a dyn Fn closure, so the caller decides where credentials come from. The value is encoded or copied and appended. The function finally replaces argument one with a Value of bytes.

```mermaid
sequenceDiagram
participant Kernel
participant resolve
participant source
Kernel->>resolve: Send args and principal
resolve->>source: credential name and owner
source->>resolve: value or none
resolve->>Kernel: args with bytes operand
```

## Table and family tests
Lines: 557-818
The test module has helpers that build a fake operator table with chosen names. The first test checks that a table missing an operator is refused at load with a typed error. Other tests check that each name round trips and that there are 131 operations, that the operations equal the effect operators of the registry hosted by os, kv or kernel, and that every one ends in an options parameter. They also check that names are unique, which operations defer completion, and that the memory, kernel, ffi, gpu and device families contain exactly the listed operations, with controls showing a host-answered operation is not kernel owned.

## Streams, errors and envelopes
Lines: 820-940
These tests check that an error kind round trips through its name and through kebab-case serde, that exactly eight operations stream, and that an operation serializes as its surface name and refuses a name from the pure path family. The envelope tests show a trailing object with key or emit is the envelope, an options object of the operation itself is not, and an envelope never stands in for a required argument. arity_is_the_declared_range checks arity ranges for several operations.

## Segment encoding and scope tests
Lines: 942-1062
current_exe is checked as a single operation with no argument. A fixture file of encoder vectors is read with env CARGO_MANIFEST_DIR and the concat macro, and every vector is checked for each encoding. Helper functions send_resolved and send_as build an os/send and run resolve_credential_segments with a fake source returning a value. Tests check that a declared bytes answer field becomes bytes and others are left alone, that a bad base64 answer is an Io error, that a segment without encode writes the credential verbatim, that bad encode or scope values are refused, that a user segment reads the viewer's credential and is denied with no viewer, and that an app segment ignores the viewer.

Other parts of the crate use OsOp and OsError in the evaluator, the grants checks and the host answerers; the shells implement the host side. Those are defined outside this file.
