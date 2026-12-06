## What this file is for
Lines: 1-42
This module defines the viewer: who the @user binding is, as one typed record. The TypeScript Viewer type is generated from it. A provider's claims are a typed list instead of open keys, while the @user binding holds the same viewer flat, with claims as ordinary keys. Two methods, from_user and to_user, convert between the two forms. The file sits in the contract part of the base crate of orbital-core.

Claim is a struct with a name and a value held as a serde_json Value, exactly as the token carried it. Viewer is a struct with an id that is the ownership key, optional email, name, role and permissions, and a list of claims. The serde attributes default and skip_serializing_if make absent fields optional on the wire. The cfg_attr lines add ts_rs attributes only under the ts-export feature, so the TypeScript type can mark email and name as optional and nullable.

## Reading claim values
Lines: 44-80
texts_of turns a slice of Values into a Vec of Strings. It maps each item with a match and collects into a Result, so the first non-text item stops the whole thing with an error message.

json_of converts a runtime Value into a serde_json value, and returns Result with a String error. It matches on every Value variant. A number that is a whole number below 2 to the power 53 becomes an integer, since a JavaScript client reads numbers exactly only up to that. Other numbers go through Number::from_f64, which refuses non-finite values, and ok_or_else makes the error lazily. Int values beyond 2 to the power 53 are refused. Bytes, blobs, lambdas and sealed values are not claims. Arrays and objects recurse, building the dotted path of the claim for error messages, and collect into a Result.

```mermaid
flowchart LR
A[Value] --> B[json_of]
B --> C[serde_json Value]
B --> D[Error text]
```

## Identity constants
Lines: 82-103
ANONYMOUS is the id and role of the viewer a session has before it signs in. SIGN_IN and SIGN_OUT name the identity effects, and is_identity_effect says an operator is one of them, which only a server kernel runs. THEME_SET and THEME_CLEAR do the same for the viewer theme effects, and NAMED is a const array of five field names that are not claims.

## Converting between Viewer and @user
Lines: 105-187
Viewer::anonymous builds the viewer for a session with no identity. from_user takes the flat @user Value and builds a Viewer. A let-else rejects anything that is not an object. A local closure called text reads a named key and returns Ok of None for a missing or null key, Ok of the string for text, and an error for any other kind. The id must be non-empty text, checked with filter and ok_or. Permissions must be a list of text. Every other key that is not one of the named fields and is not null becomes a Claim through json_of.

to_user goes back. It builds a ValueMap, inserts the id and the present fields, turns permissions into an array of strings, and inserts each claim after checking that its name does not repeat a named field or another claim. from_json_value converts the claim's JSON back into a Value, with map_err adding context to the error.

```mermaid
sequenceDiagram
participant Session
participant Viewer
Session->>Viewer: from_user with flat @user
Viewer->>Session: Viewer with typed claims
Session->>Viewer: to_user
Viewer->>Session: flat Value
```

## Tests and how the crate uses it
Lines: 189-329
The tests build a Firebase-like user with nested claims. They check that claim values survive a round trip with no loss, that the serde wire form round trips, that absent fields are left out and claims default to an empty list, that a null claim counts as absent, and that bad input is refused: a missing id, an empty id, a role that is not text, permissions that are not a list, a NaN claim, and a non-record. They also check the anonymous viewer, the identity and theme effect predicates, and that to_user refuses a claim that shadows a named field.

Other parts of the crate and the shells, defined elsewhere, use Viewer to bind @user at sign in, and use the effect names and predicates to route identity and theme effects to the server kernel.
