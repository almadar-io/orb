## What this file is for
Lines: 1-62
This file is the host-side handle on the kernel's encrypted credential store. The kernel, compiled to wasm, does encryption, row shape and every failure rule. This TypeScript class only lists rows from the host's medium into the kernel and writes back what the kernel records, one operation at a time. It lives in the credentials folder of the TypeScript shell's kernel package.

It imports values and types from the core package, including EntityRowSchema, a runtime schema used to validate rows, and from the core kernel-wire entry point. CredentialRowsPort is an interface for the four raw asks a host answers: list, create, update and delete, all returning promises. The delete answer is a boolean and must be atomic, so it works as a conditional delete.

CredentialVaultKernel describes the slice of the wasm class this handle calls. Almost every method returns JSON text, so the handle has to parse and check each answer. TokenRequest, TokenReply and the TokenEndpointPost function type describe the network call the host sends for the kernel without deciding anything about it. CredentialExchangeError extends Error and carries the kernel's failure kind as a readonly constructor parameter property.

```mermaid
flowchart LR
A[CredentialRowsPort] --> B[CredentialVault]
C[CredentialVaultKernel] --> B
D[TokenEndpointPost] --> B
```

## Checking what the kernel returns
Lines: 63-157
Because the kernel answers in JSON text, a set of small functions turns text into typed values and throws when the shape is wrong. FAILURE_KINDS is a readonly array of the allowed failure kinds, and failureOf finds the matching one. standingOf builds a CredentialStanding, using a conditional spread to add the label only when it is a string. requestOf validates a token request and its ticket number, mapping over the headers and throwing on a bad pair.

parsed, objectOf, textOf and numberOf are narrowing helpers: each checks the runtime type with typeof or isJsonObject, a type guard that tells the compiler what the value is afterwards, and throws a descriptive Error otherwise. entryOf and writeOf build CredentialEntry and RowWrite values. RowWrite is a discriminated union: each member has a write field with a distinct literal, and the compiler narrows on it.

The theme is explicit failure: nothing here reads a malformed answer as an empty one.

## The vault class and its queue
Lines: 158-252
CredentialVault has a private constructor, so callers must use the static async open method. open creates the instance, awaits reload, and returns it. The class holds a Set of listeners, a promise named queue and a broken flag.

reload lists the rows into the kernel through load and clears the flag, or sets it and rethrows. current throws while the flag is set. apply drains the kernel's recorded writes with takeWrites and applies each create, update or delete to the port, setting broken on failure.

serial chains each operation on the previous promise, so only one runs at a time; the stored queue swallows errors so a failure does not block later work. exclusive wraps work in serial: it reloads if asked or broken, runs the synchronous work, applies the writes, notifies subscribers and returns the result. Generics let it return whatever the work returned.

```mermaid
sequenceDiagram
Caller->>CredentialVault: set
CredentialVault->>Kernel: work
CredentialVault->>Kernel: takeWrites
CredentialVault->>RowsPort: create or update
CredentialVault->>Caller: entry
```

## Reads and writes
Lines: 253-311
resolve, label, snapshotEnv, entries and listing read through current and parse the answer. They are synchronous because the kernel already holds the rows. set, replace and persist go through exclusive, parse the entry the kernel returns and give back a CredentialEntry. remove returns whether a row existed.

CredentialVaultModule, CredentialEntry, CredentialRotation and CredentialListing are the exported shapes for the kernel module and for settings-page data. Entries carry only the last four characters, never plaintext.

## Token exchange and rotation
Lines: 313-404
Two private maps, flights and turns, hold promises keyed by credential. post sends the request and, on failure, abandons the kernel's ticket and throws a transport error. finish gives the reply to the kernel's connectFinish and returns the standing or throws the kernel's failure.

connect starts a grant. For a refresh_token grant it queues behind the previous exchange for the same key, so refreshes for one credential run in turn; a finally block removes the entry when it is still current. It returns an object with either ok or error, a result-style union, and rethrows anything that is not a CredentialExchangeError.

resolveFresh asks the kernel whether the value needs a refresh. If not it returns the resolved value. If so, concurrent callers share one flight: a second caller abandons its own ticket and awaits the running promise. An invalid_grant failure returns undefined. rotate runs the kernel's rotate with a fresh reload and returns the three counts.

## How the crate uses it
Lines: 404-404
The package index re-exports this file. The scope file imports the CredentialVault type to hold the installed and per-tenant stores, and hosts supply the rows port and the kernel. Those hosts are defined elsewhere.
