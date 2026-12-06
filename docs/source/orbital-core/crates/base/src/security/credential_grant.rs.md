## What this file is for
Lines: 1-75
This file implements the OAuth token exchange as pure functions. It builds the token request a host will send and reads the answer, but it does no I/O and has no clock. The caller posts the request and passes in the current time as now. It sits in the security module of the base crate, so any host can reuse it without carrying its own OAuth logic.

The first items set up the vocabulary. EXPIRY_SKEW_MS is a constant of 60 seconds: an access token is treated as expired that long before the provider says. ClientAuth is an enum with Body, Basic and None, deriving Serialize and Deserialize with rename_all snake_case, which maps variant names to lowercase wire names. The cfg_attr line adds a ts_rs derive only when the ts-export feature is on, a way to attach a derive conditionally.

GrantErrorKind lists why an exchange failed: InvalidGrant, InvalidClient, Refused and Malformed. GrantError pairs a kind with a message, and its private constructor takes impl Into<String>, so it accepts both str and String. CodeExchange and RefreshExchange carry borrowed text with a lifetime parameter 'a, which means the struct only holds references and cannot outlive the strings it points at. FormRequest holds headers and a body.

```mermaid
flowchart LR
A[CodeExchange] --> B[client_form]
C[RefreshExchange] --> B
B --> D[FormRequest]
D --> E[parse_token_response]
E --> F[TokenGrant]
```

## Authorization code and refresh requests
Lines: 76-111
authorization_code_request builds a vector of name and value pairs for grant_type, code and redirect_uri, adds code_verifier when the optional verifier is present with if let Some, and passes the pairs to client_form, which adds the client credentials. refresh_token_request does the same for a stored refresh token. Both return Result<FormRequest, GrantError>, so a failure such as a missing secret is a value, never a panic.

## Declared token specs and client credentials
Lines: 112-224
AssertionSpec describes an RFC 7523 assertion: the signing key name, an optional subject, an audience and a time to live. Its serde attributes use camelCase and skip the optional subject when it is None. JsonTokenSpec describes a JSON-body token endpoint field by field, naming where the client id, secret, access token, refresh token and lifetime live in the request and answer. ParamsIn says whether extra parameters go in the body or the query. TokenParam is a name and value pair. ClientCredentialsSpec holds the grant type, the parameters and where they go. These are data the program declares, so no provider is hard-coded.

client_credentials_request validates its input first. It refuses an empty grant type, refuses ClientAuth::None, and refuses a parameter that is empty or named in RESERVED_TOKEN_PARAMS. It then builds the pairs, joins scopes with a space, and either extends the body or builds a query with form_urlencode. The result struct ClientCredentialsRequest holds the query and the form request. The shared refused helper creates a Refused error.

## Service account assertions
Lines: 225-322
JWT_BEARER_GRANT_TYPE is the standard URN. json_text uses serde_json to quote and escape a string. ServiceAccountDocument derives Deserialize, with a rename for the type field since type is a Rust keyword, and every field is an Option so a missing one gives a clear error rather than a parse failure. parse_service_account reads the text, checks the type is service_account, and uses a closure called field to demand each remaining field be present and non-empty.

assertion_jwt builds a signed RS256 token. now_ms is divided into whole seconds with div_euclid, the expiry is added with saturating_add, and the claims are written by hand in a fixed order: iss, sub, scope when any, aud, iat, exp. The header names the key id. The signing input is the two base64url parts joined by a dot, signed with crate::codec::rsa_pkcs1_sha256_sign, and the result is wrapped in Secret, a type from the secret module that hides its contents from Debug output. The seed argument only blinds the private operation. jwt_bearer_request then makes the form body carrying the assertion.

```mermaid
sequenceDiagram
participant H as Host
participant G as credential_grant
H->>G: assertion_jwt
G->>G: parse_service_account
G->>G: rsa_pkcs1_sha256_sign
G->>H: Secret JWT
H->>G: jwt_bearer_request
```

## Metadata server and JSON token endpoints
Lines: 323-442
METADATA_ORIGIN is the Google metadata server address and the kernel owns it, so no program may name it. is_metadata_endpoint uses strip_prefix twice and checks that the rest is empty or a query, so lookalike hosts and paths are rejected. metadata_token_request builds the GET address with comma-joined scopes and the Metadata-Flavor header, returning a tuple.

json_token_request writes a JSON body by hand with escaped values, using the field names from the spec. json_token_refresh_request returns an Option because the spec may declare no refresh field, and uses the question mark operator on an Option to exit early.

parse_json_token_response reads the answer. A non-2xx status maps by match with guards: 400, 401 and 403 are InvalidGrant for a refresh and InvalidClient for a mint, anything else is Malformed. The body is never echoed in messages, a deliberate security choice. It parses the JSON, finds the access field by its declared name, optionally reads a lifetime as seconds, and computes expires_at with saturating arithmetic and the skew. It returns a TokenGrant.

## Form headers, client authentication and the token answer
Lines: 443-580
form_headers gives the form content type and an Accept header. client_form is the shared path that adds client authentication. For Body it appends client_id and, if present, client_secret. For None it appends only a non-empty client_id. For Basic it requires the secret, joins the URL-encoded id and secret with a colon, base64 encodes it and sets an Authorization header. A match on the enum must cover all three variants, which is how the compiler ensures no auth mode is forgotten.

TokenGrant is the success value: a Secret access token, an optional Secret refresh token, an optional expiry and an optional label. TokenBody and IdClaims derive Deserialize for private parsing. label_of takes the middle part of an id token, decodes it with base64 URL_SAFE_NO_PAD, and reads an email claim, using Option chaining so any failure just yields None.

parse_token_response handles standard OAuth answers. An error field maps to InvalidGrant, InvalidClient or Refused whatever the status. A non-2xx status without an error is Malformed. The access token must be non-empty and token_type must be bearer, compared without case. The expiry is the lifetime plus now minus the skew.

## Tests for the form requests
Lines: 581-796
The tests module covers request building and response parsing. Helper functions build a CodeExchange and look up a header. Tests check that the form body escapes reserved characters while keeping pair order, that refresh uses the same client-auth path, that Basic moves the client into the Authorization header, that Basic without a secret is refused, and that None sends only a client id when one exists.

Response tests check a full response gives tokens, a skewed expiry and a label from the id token, that a minimal response works and that bearer is case-insensitive, that a bad id token gives no label without failing, and that a short lifetime is already expired. OAuth errors map to their kinds, and a table of malformed answers checks that each is Malformed and never echoes the secret-looking text in the message.

## Tests for assertions and JSON endpoints
Lines: 797-940
These tests load a fixture file found through env!(CARGO_MANIFEST_DIR) and compare the assertion with a known answer signed by OpenSSL, so the Rust signing matches an independent implementation. They show the seed and sub-second clock change nothing, that without a subject sub falls back to the client email, and that bad documents (a PEM, wrong type, missing fields, empty values) are all refused without leaking key text.

Next, the JWT bearer form is byte exact with no client credentials. A GoCardless-shaped JsonTokenSpec checks that mint and refresh bodies are exact and escaped, that answers are read by declared fields with the skewed expiry, and that failures are typed by status and never echo the body.

## Tests for client credentials and metadata
Lines: 941-1019
The last tests cover client credentials with query parameters and Basic auth, the standard body form with scopes and parameters, and refusals for missing authentication, an empty grant type or reserved parameter names. They also check the metadata request address, header and comma-joined scopes, that only the exact kernel metadata address counts as a metadata endpoint, and that a metadata reply reads as a bearer grant with no refresh token.

The rest of the crate uses these functions as the single source of truth for OAuth bodies and parsing. Hosts send the requests and supply the time; the Secret type from the secret module keeps tokens out of logs.
