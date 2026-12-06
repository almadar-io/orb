## What this file is for
Lines: 1-24
This module adds the oauth row kind to the encrypted credential store: a granted access token, with its refresh token, kept for one name and principal, plus the exchanges that create and renew it. The header states the key rule: the program that asked never sees a token; it gets only connected and a label.

It is a child of credential_store, so it can use the parent's private items: storage_key, EncryptedCredentialStore, RowBody and OAUTH_KIND, imported with super. The request builders and parsers for each grant come from the base crate credential_grant module and are defined elsewhere. Two constants name the service label oauth and the record version 1.

## Transport and the pending exchange
Lines: 26-148
TransportError is a tuple struct around a String. CredentialTransport is a trait with Send and Sync bounds and two methods: post_form for a token endpoint and metadata_get for the metadata address, each returning a status and body or a TransportError. The store does no network I/O itself; the host supplies this capability, a classic dependency-inversion seam.

ExchangeKind is a Copy enum, Form or Metadata. PendingExchange holds what the host sends plus a ticket. ExchangeTicket wraps a private enum Exchange with seven variants: Code, Refresh, Assertion, JsonMint, JsonRefresh, ClientMint and Metadata. Each variant carries only the data needed to finish that grant and persist the result, such as names, principal, endpoint and client credential references. An enum with named fields shows how Rust models a closed set of cases as one type. Drop on ExchangeTicket zeroizes refresh tokens with an or-pattern in if let, and Debug impls print no secrets.

```mermaid
classDiagram
PendingExchange --> ExchangeTicket : ticket
ExchangeTicket --> Exchange : exchange
Exchange : Code
Exchange : Refresh
Exchange : Assertion
Exchange : Metadata
```

## The sealed record and error mapping
Lines: 150-222
RefreshStart is an enum: Resolved with an optional value, or Exchange with a pending exchange. OauthRecord is the sealed content of a row, serialized with serde: camelCase names, deny_unknown_fields, and defaults plus skip_serializing_if so optional fields vanish from the JSON. It holds the access and refresh tokens, expiry, endpoint, client refs, auth mode, and optional specs for assertion, json token and client credentials, plus a metadata flag. skip_serializing_if with std::ops::Not::not omits a false flag. parse accepts only the current version and a nonempty access token, using Option filter. zeroize wipes both tokens. from_grant_error converts a GrantErrorKind to a ConnectFailureKind with a match.

## Starting a connect
Lines: 224-332
connect locks a per-credential flight mutex only for refresh grants, using bool then and an underscore-named guard so it lives to the end of the function, then runs connect_begin and send_exchange. connect_begin touches no network: it refuses unsupported grants, an empty principal, a disabled store, then ensures warm, and dispatches on the grant string to the right pending builder. The question mark and map_err turn store errors into typed ConnectFailure values.

## Building each pending exchange
Lines: 334-538
metadata_pending, code_begin, assertion_pending, json_mint_pending, client_mint_pending and json_refresh_pending each build the request using base crate functions and wrap a ticket. code_begin resolves client credentials by name through resolve_client, then calls authorization_code_request with a borrowed CodeExchange struct. blinding_seed fills 32 bytes from the injected iv source in chunks, and held_text reads a grant input or refuses naming the credential. assertion_pending signs a JWT with a stored service account key and zeroizes the key copy. client_mint_pending may append a query to the endpoint, choosing a question or ampersand joiner. The attribute allow too_many_arguments silences a lint.

```mermaid
flowchart LR
A[connect_begin] --> B[grant match]
B --> C[pending builder]
C --> D[PendingExchange]
D --> E[send_exchange]
```

## Finishing an exchange
Lines: 540-795
send_exchange picks post_form or metadata_get by kind, maps a transport error to a Transport failure, and calls connect_finish. connect_finish consumes the ticket and matches each Exchange variant. Each arm parses the token response with the store's clock, builds an OauthRecord and calls persist_record. For Refresh and JsonRefresh, an invalid_grant error drops the row, and a rotated refresh token replaces the old one, falling back to the old one with or_else; when the refresh came from another credential, write_back_refresh updates that source. The result is a CredentialStanding.

## Helpers for resolving and persisting
Lines: 797-893
write_back_refresh looks up the source credential's service and stores the rotated token. resolve_client reads the client id and secret through grant_input and refuses missing ones. persist_record serializes the record to JSON, builds a RowBody with kind oauth, calls store_row, and zeroizes the plaintext. held_record clones the stored record, is_due checks expiry against the clock through a chain of and_then calls ending in is_some_and, and flight returns the shared Arc of Mutex for a credential, using entry and or_insert_with.

## Resolving a fresh token
Lines: 895-992
resolve_fresh returns the access token, refreshing first when it is past its expiry. Concurrent resolves of one credential share a single refresh through the flight lock. It uses refresh_begin to get either an answer or a pending exchange, then sends it with the optional transport; an invalid_grant answer yields None while other failures keep the row and are returned. refresh_begin inspects the held record and picks the refresh path by record kind: metadata, assertion, client credentials, json token, or a plain refresh token, returning Resolved None when nothing can renew it.

```mermaid
sequenceDiagram
participant C as Caller
participant S as Store
participant T as Transport
C->>S: resolve_fresh
S->>S: is_due and refresh_begin
S->>T: post_form
T-->>S: status and body
S-->>C: access token
```

## Refresh grants and the helper struct
Lines: 994-1111
refresh_grant_begin handles a refresh_token connect: with a named refresh credential it reads that token, refusing a name equal to the credential itself; otherwise it uses the held record, refusing records granted another way and endpoints that differ from the one granted at. refresh_pending builds the refresh request and the Refresh ticket. ClientRefs is a small struct with lifetime parameter a that borrows three client fields, so no strings are copied.

The credential store root re-exports CredentialTransport and the exchange types from this file, and the Credentials type uses resolve_fresh and connect; those are defined elsewhere.
