## What this file is for
Lines: 1-41
This is the test file for the encrypted credential store, compiled only for tests as the tests child of the credential_store module. It begins with a glob import of the parent, so it can see private items such as Key, Stored and seal. It reads a JSON fixture shared with the JavaScript store, located through the CARGO_MANIFEST_DIR environment variable at compile time by the env! macro and concat!, which joins string literals.

Fixed is a tuple struct wrapping a vector of rows that implements CredentialRows as read only: list clones the rows and every write returns an error. This shows the value of the row port trait: a test double needs only four methods. js_store builds a store from the fixture's rows and keys, and principal_of reads an optional principal from a case.

## Cross-checking with the JavaScript store
Lines: 43-183
The first test opens rows written by the JS store and checks that every plaintext, label and masked tail matches what the JS store resolves. This is a compatibility test across languages, driven by data. The listing test shows the tail rule: from eight characters up, the last four, and nothing for seven; it uses accented characters to show tails count characters, not bytes.

The label tests show a label is stored in the clear beside the ciphertext and is never the secret, survives a reopened store, survives a plain set and a key rotation, can be replaced by relabeling, and disappears on remove. A control test shows a row with no label reads None and an empty label is refused. A control test is one that checks the opposite case to make sure the main assertion is not vacuous.

```mermaid
flowchart LR
A[fixture json] --> B[Fixed rows]
B --> C[js_store]
C --> D[resolve and label]
```

## Unreadable rows and key handling
Lines: 185-347
Helpers row_id and rows_with_unreadable pick fixture rows by env var. One test shows a row no held key opens fails warm, names its id, leaves the store unwarmed, resolves nothing and blocks writes. Another shows a missing previous key fails the warm naming the rows it hides. A table of closures, typed as dyn Fn over a mutable Value, breaks one field at a time: empty iv, bad tag, non-string ciphertext, empty principal, an unknown kind and an empty id; each must fail the warm, and a row of the retired derived kind fails with its own message. A user row stripped of its principal fails because the principal is bound into the encryption as associated data.

The last test here proves byte-for-byte compatibility with Node's crypto: it injects a fixed iv closure through with_iv and compares the ciphertext, tag and key id from seal against the fixture.

## Files, rotation and no master key
Lines: 349-474
temp_file builds a per-process temp path. The file store test sets two credentials, reopens a new store over the same file, resolves both, checks the JS row shape fields exist, that no principal key appears on an app row and that the plaintext never appears in the file, and that removing twice reports true then false. The rotation tests load fixture rows into memory, rotate, and check the counts, then check a rotation over an unreadable row fails naming it and touches no row. Without a valid master key, nothing is stored or read: enabled is false, warm returns zero, set and rotate fail, and listing is empty.

## Store backed and recorded rows
Lines: 476-625
StoreCredentialRows is tested over an InMemoryPersistence: rows survive a new store, the persisted row holds ciphertext and no value field, and an update of a missing row is not an error. RecordedCredentialRows is tested by running a store over it, taking the writes, replaying them into a fresh memory medium, and opening a second store over it; the kinds come out as create, update, create, delete. A control shows loading rows drops writes the host never applied.

A unix-only test, gated by cfg unix, checks the file is mode 0600 on every save, even after someone loosened it, and the temp file is renamed away. The last test here shows Key and Stored zeroize their bytes, using the Zeroize trait.

```mermaid
sequenceDiagram
participant S as Store
participant R as RecordedRows
participant H as Host medium
S->>R: create update delete
R-->>S: take_writes
S->>H: apply recorded writes
```

## OAuth connect tests
Lines: 627-818
A nested module oauth_connect adds a Fake transport implementing CredentialTransport: it records each request in a std Mutex and returns a canned reply. The store helper sets client id and secret credentials. grant builds a CredentialGrant for an authorization code. Tests show success persists an oauth row per principal and answers only connected and a label, the request body carries the client resolved from the store, a second principal and the app scope see nothing, and the row survives a restart with ciphertext only. Basic auth puts the client in an Authorization header and not in the body.

Failure cases map status and body to ConnectFailureKind values and persist nothing. A transport error becomes Transport, a missing client credential is refused before any post, and a store without a master key is Unavailable. Connecting over a plain row replaces it and the reverse holds. Credentials::connect_of works through its transport and is unavailable without one. A begin then finish split equals connect, and a failed finish persists nothing.

## Refresh tests, first half
Lines: 818-900
A nested refresh module adds a Scripted transport that sleeps and replays a list of replies, and a clocked helper whose clock is an AtomicI64 behind an Arc, so tests can advance time by adding to it. The first tests show an unexpired token needs no transport call, and an expired token refreshes exactly once under eight concurrent threads, because the per-credential flight lock makes the others wait and then read the new token. The request body for the refresh is checked for its leading fields.

## Refresh outcomes and the explicit grant
Lines: 901-1023
After a refresh the rotated token persists across a restart and is the one used next time, while an answer without a new refresh token keeps the old one. An invalid_grant answer drops the row, so the status becomes not connected. A transport failure keeps the row and returns a typed error with no token text, and a later successful refresh recovers. An expired row with no refresh token answers not held without a call. The explicit refresh_token grant exchanges the stored token and answers connected; without a stored token it fails as invalid grant and posts nothing. The Credentials host refreshes on secret and secret_of through its transport.

```mermaid
stateDiagram-v2
[*] --> Fresh
Fresh --> Expired : clock advances
Expired --> Fresh : refresh succeeds
Expired --> Dropped : invalid_grant
Expired --> Expired : transport failure
```

## Service accounts and the environment
Lines: 1024-1229
A Recording transport records posts and metadata GETs. jwt_bearer tests use a fixture of a service account key. Connecting posts the signed assertion, matching the request the base crate builds, and keeps an access row with no key in the answer. An expired row is re-signed with new iat and exp claims decoded from the assertion, while a live one posts nothing. Failures for a missing key, a wrong account type or a bad PEM post nothing and never name key text. The explicit refresh grant refuses a jwt row.

Several tests show the signing key may be held only in the environment, read but never copied into the store, that a stored key shadows the environment, that under store source mode an environment key is not used, and that a key in neither place is refused. A split begin and finish equals connect.

## JSON token and client credentials grants
Lines: 1231-1397
bank_grant declares a json-token form: field names for client id, secret, access, refresh, expiry, plus a refresh endpoint and body field. Tests show the declared JSON body is posted with a JSON content type, renewal goes through the refresh endpoint with the declared body, a refused refresh drops the row, and a form with no refresh endpoint never renews. Failures are typed.

zoom_grant uses the client-credentials grant with basic auth, a custom grant type and parameters placed in the query; the endpoint gets the query appended and the body carries the grant type. The token mints again on expiry, and rows hold ciphertext only. A missing client secret posts nothing and the refresh grant is refused for such a row.

## Metadata grant
Lines: 1399-1493
The metadata grant names only scopes and never an endpoint: the kernel owns the metadata server address, built from the scopes into a URL on the metadata host with a Metadata-Flavor header. Tests show it is sent as a GET and never a form post, a live token asks nothing, an expired one asks the same address again, and rows hold ciphertext only. The begin function reports an ExchangeKind of Metadata for it and Form for others. Failures are Malformed for a non-JSON body or a missing token, and the refresh grant is refused. Parsing a request that carries a token endpoint, client id, signing key or audience is refused, using the request helper that calls CredentialGrant::from_request.

## Stored refresh tokens and write-back
Lines: 1495-1700
A stored_refresh_grant names a refresh credential held in the store or environment. Tests show it is exchanged into an access row that then renews itself, and that the rotated refresh token is written back into the stored credential, keeping its service and creating no other credential, surviving a restart, and updated again by an automatic refresh. A comment cites rule EXEC-CRYPTO-4. A provider that does not rotate, or echoes the same token, causes no write, checked by comparing the updated_at stamp. A row from an authorization code exchange keeps its rotation in the row only. A write-back that cannot land fails the connect and keeps the prior row.

More tests show client auth none with no client id posts only the grant and token, a missing or self-naming refresh credential posts nothing, and an environment-only refresh token is exchanged like a stored one, while a stored one shadows it and store source mode ignores the environment.

## Request parsing and the wire round trip
Lines: 1682-1772
The request helper parses a JSON object through CredentialGrant::from_request with a viewer. One test checks every grant names its own keys and refuses another grant's keys: jwt, json-token and refresh forms, bad ttl values, missing audience, half-declared refresh fields, and an unknown grant such as password. A user scoped refresh takes the viewer as principal. Another test covers the client-credentials shape, with defaults for grant type, params and place, and refusals for a bad paramsIn, malformed params, client auth none, stray keys and a missing secret.

The last test sends each new grant through CredentialGrantWire, the serialized form node and wasm hosts use, and back, asserting equality. In the crate, this file only tests the credential_store, credentials and credential_admin modules; it adds no production code.

```mermaid
flowchart LR
A[CredentialGrant] -->|to wire| B[CredentialGrantWire]
B -->|json| C[host]
C -->|from json| B
B -->|into| D[CredentialGrant]
```
