## What this file is for
Lines: 1-31
This file defines Secret, a wrapper for a value that never prints. It is the type of every credential the kernel and its hosts pass around, and it lives in the security module of the base crate. The module comment explains the rule: Debug, Display and Serialize all show the REDACTED text, so a log line, a trace, a journal dump or a derived Debug over a struct that holds a secret cannot leak it. Reading the value takes an explicit call.

REDACTED is a public constant holding the text shown instead. Secret<T> is a tuple struct with one private field, so code outside the module cannot reach the value except through the methods. It derives Clone, PartialEq, Eq, Hash and Default but deliberately not Debug. The impl block gives new, expose, which borrows the inner value, and into_inner, which moves it out. Every call to expose marks a place where a value leaves its wrapper on purpose, which makes leaks easy to audit.

```mermaid
flowchart LR
A[Secret] --> B[REDACTED]
A --> C[expose]
D[SecretText] --> A
```

## Redacting trait impls
Lines: 32-66
Two From impls make construction easy: one from &str into Secret<String> and a generic one from any T. The Debug and Display impls are hand written and ignore the contents, writing REDACTED. They are generic over T with no bound, so they work for any wrapped type including types that are not themselves printable.

Serialize writes the redacted string, which means a Secret inside a serialized struct never reveals its value. Deserialize goes the other way: it reads a T through the inner deserializer and wraps it, with the bound T: Deserialize<'de>. The lifetime 'de ties the deserialized data to the input it was borrowed from. So a Secret can be read from input but never written back out by accident.

## SecretText for the wire
Lines: 67-93
Sometimes a host really must receive the value. SecretText is the one wrapper allowed to write it out. It holds a Secret<String>, derives Debug so it shows as SecretText(<redacted>) because the inner Debug redacts, and offers new and into_inner. Its Serialize impl calls serializer.serialize_str with the exposed value, and its Deserialize reads a String and wraps it. A wire type that needs to carry a credential uses SecretText on purpose, and the choice is visible in the type.

## Tests and how the crate uses this
Lines: 94-145
The tests check that formatting a Secret, and an Option holding a reference to one, prints redacted, that JSON serialization gives the redacted string, and that expose and into_inner return the value. A SecretText writes the real string to JSON yet still prints nothing in Debug. A struct with a Secret field read from JSON never leaks the value through Debug or serialization, while the rest of the struct still prints, and equality compares the real values.

The rest of the crate wraps tokens and keys in Secret, as credential_grant.rs does for access tokens and signed assertions, and uses SecretText on wire types that must deliver a secret to a host.
