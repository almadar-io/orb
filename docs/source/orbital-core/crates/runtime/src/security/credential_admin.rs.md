## What this file is for
Lines: 1-11
This file holds the shapes the credential store answers with and the raw store asks that the credential operators make. Its header says the host supplies the store and the mode flag, while the std-credential-admin program owns every rule over what they answer, so this Rust code only carries data and refuses malformed requests. It imports serde derive traits, helper functions and the Secret wrapper from the base crate, and the IoPort type from the resumable module.

## Store state types
Lines: 12-77
StoredName holds a service, a credential name and an optional last4: the final four characters of a secret of eight or more, never the value. The serde attributes default the field and skip it when None, which shapes the JSON. cfg_attr adds ts-rs derives only in tests with the ts-export feature, so the same structs also generate TypeScript types.

StoreListing says whether the store can encrypt and lists its rows. EnvTail has an impl with of, which counts characters and uses then on a boolean to produce last4 only from eight characters up. EnvTails is an enum with a serde tag attribute: Held carries tails and Unsupported carries nothing, so the JSON has a kind field. CredentialStanding carries connected and an optional label, with an of constructor.

```mermaid
classDiagram
StoreListing --> StoredName : entries
EnvTails --> EnvTail : Held
CredentialStanding : connected
CredentialStanding : label
```

## Grants and failures
Lines: 79-151
The base crate's grant spec types are re-exported. CredentialGrant is a plain struct with the data of one credential-connect ask: name, optional principal, token endpoint, grant kind, a code wrapped in Secret, redirect URI, optional verifier, client details, scopes and optional specs for assertion, json token and client credentials. Secret wraps a value so it never prints, a newtype for safety.

ConnectFailureKind is a Copy enum with eight variants, renamed to snake case for serde, and as_str maps each with a match to a static string. ConnectFailure pairs a kind with a message; its constructor takes impl Into of String, so callers can pass a str or String. NO_CONNECT is the message constant.

## Parsing a connect request
Lines: 153-339
Constants list the allowed keys per grant. CredentialGrant::from_request parses a Value into a grant, returning a ConnectFailure on error. It defines two closures, refused and by_refusal, to build typed failures. let else rejects a non-object. closed_keys rejects unknown keys, and the credential and scope pair is parsed as a slot through parse_slot_object; a user scope needs a signed-in viewer or fails as Unsigned.

The grant string selects an allowed key list with a match, concatenating slices, and any key outside shared and allowed lists is refused. Then each optional piece is built only for its grant: clientAuth, scopes through collect into Option of Vec, then ok_or_else to turn None into an error, the jwt assertion with a ttl range check, the json-token spec with a rule that refresh endpoint and body field come together, and client credentials with params and paramsIn. Finally the struct is assembled, wrapping the code in Secret. Collecting an iterator of Options into one Option stops at the first None.

```mermaid
flowchart LR
A[request Value] --> B[closed_keys]
B --> C[grant match]
C --> D[specs]
D --> E[CredentialGrant]
```

## Rotation counts and the ask function
Lines: 341-412
RotateCounts has three u64 fields in camelCase. The private helpers object and text build a Value object from pairs and read a required text field with errors naming the operation. ask takes an IoPort, a CredentialAdminOp and the request, and matches the op: List maps entries to rows, Set writes, Remove deletes, Test checks a held value with expose, Mode reads or writes the flag, Rotate returns counts as numbers. Each arm returns an object Value.

The credential operators of the kernel call ask, and the std program interprets the answers; both live elsewhere. The SecretSource trait uses these types in its signatures.

```mermaid
sequenceDiagram
participant O as Operator
participant A as ask
participant P as IoPort
O->>A: op and request
A->>P: store call
P-->>A: reply
A-->>O: Value
```
