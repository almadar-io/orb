## What this file is for
Lines: 1-8
This module holds the argument readers and the bytes encoding that every family of the native os answerer shares. An os ask arrives as an operation (OsOp) and a slice of kernel Values, and each family (files, network, processes, and so on) must pull typed arguments out of that slice and report a precise error when one is wrong. Putting the readers here means every family words its errors the same way.

The imports are the base64 crate's STANDARD engine and its Engine trait, which must be in scope to call decode, plus OsError, OsErrorKind, OsOp and Value from orbital_core_base. The cfg not std line pulls in the prelude for builds without std. Every reader is pub(super), which makes it visible to the parent os_host module and its children but not to the rest of the crate: a visibility choice that keeps this helper layer private to the os answerer.

## Error builders and the base reader
Lines: 10-33
denied builds an OsError of kind Denied with a message that begins with the op name, so a refusal reads like os/spawn: command not granted. invalid builds an Invalid error naming the one based argument position and what was expected. The private generic function arg takes a slice with the lifetime a and returns Result<&'a Value, OsError>: the returned reference borrows from the slice, and the lifetime parameter says so. It uses get and ok_or_else, which turns a missing element into an error built lazily, only on the failing path.

arg_opt is the optional reader. It returns Option<&Value> and treats both a missing argument and an explicit null as absent, using filter on the Option from get.

## Typed readers
Lines: 35-75
arg_str matches the value and accepts only a String, returning a borrowed str. The question mark after arg propagates a missing argument error early. arg_i64 asks the Value for as_int, which accepts an int or a number that is exactly one, and converts None to an invalid error with ok_or_else. arg_bool accepts only a Bool and copies it out of the reference with a star.

arg_bytes accepts a Bytes value or standard padded base64 text, a deliberate two form input. Bytes are copied to a Vec with to_vec. Text is decoded with STANDARD.decode, and the decode error is mapped into an Invalid OsError using map_err and a closure. bytes_value goes the other way and makes a Value from a byte slice. Together they define the one encoding the os families share.

```mermaid
flowchart LR
A[arg] --> B[arg_str]
A --> C[arg_i64]
A --> D[arg_bool]
A --> E[arg_bytes]
A --> F[arg_opt]
```

## Tests
Lines: 77-188
The tests module defines a constant op and a helper to build string Values. The tests show that a wrong type or a missing argument is Invalid and names the position, that integer arguments reject fractions, NaN, infinity and huge floats while accepting an int past two to the 53rd, that optional arguments are absent when missing or null, and that bytes round trip through padded base64 including all 256 byte values and non UTF-8 data. Invalid base64 inputs return an error instead of panicking. The last test checks the denied message text.

## How the crate uses it
Lines: 188-188
The os family modules (file system, network and others, defined elsewhere in os_host) call these readers at the top of each operation to turn the argument slice into typed values, and call denied when a grant does not cover a request. Because both live here, an Invalid or Denied error looks the same from every family.
