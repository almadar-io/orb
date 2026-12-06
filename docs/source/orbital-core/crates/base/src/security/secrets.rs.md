## What this file is for and the violation type
Lines: 1-116
This file is the secret-flow checker. A config knob typed secret may only flow into an auth credential slot, and every credential slot must be a secret knob. The module comment cites the embedded kernel design doc, which is outside this file. It is a whole-program walk over the program's JSON, run before inline replaces the config reads with values, so the caller runs it on the parsed program and on every behavior file that uses loads. It lives in the security module of the base crate.

A set of public constants gives the stable error codes, such as ORB_HTTP_AUTH_CREDENTIAL_NOT_SECRET and ORB_SECRET_OUTSIDE_AUTH. SecretFlowViolation is an enum with seven variants, each carrying a path string and sometimes a slot name or an allowed list. This is a sum type with named fields, so each breach carries exactly the data it needs.

The impl block gives four methods, each a match over the variants: code returns the constant, path uses an or-pattern to bind the same field from several variants, message builds readable text with format!, and suggestion returns a fixed fix hint. Match arms with a guard, as in the CredentialNotSecret message, pick different text depending on the slot. The compiler forces every method to handle each new variant.

```mermaid
classDiagram
SecretFlowViolation <|-- CredentialNotSecret
SecretFlowViolation <|-- OutsideAuth
SecretFlowViolation <|-- SegmentEncodeInvalid
SecretFlowViolation <|-- CredentialPrefixInvalid
```

## Credential slots and the entry point
Lines: 117-245
credential_slots maps an auth scheme name to the keys that carry a credential name: bearer, api-key and hmac-sha256 use credential, basic uses user and credential, token-exchange uses clientId and clientSecret, jwt-bearer uses key. It returns a static slice of static strings. OAUTH_CLIENT_SLOTS and CREDENTIAL_CONNECT_SLOTS are constants for the other places credentials appear.

slot_credential reads a slot value that is either a plain string or an object with only credential and scope keys. is_slot_object and token_body_fields are small helpers; the latter returns impl Iterator chaining and_then, flat_map and filter_map over serde_json values. auth_uses_user_credentials checks for scope user. config_knob uses strip_prefix to take the knob from a whole-string @config.knob read.

secret_flow_violations is the public entry point. It uses let-else to return early without orbitals, loops over orbitals and traits, builds a path string such as orbitals[0].traits[0], and calls check_expr on each guard and effect of transitions, ticks and listens. secret_knobs lists the trait's config entries whose type is secret. Small helpers such as is_http, credential_effect, has_trailing_options and http_request pick out call shapes from the JSON arrays.

## check_expr
Lines: 246-366
check_expr is the heart of the checker. It takes the expression, the secret knob names, a path and a mutable output vector, and runs many visitors over the same expression. It checks http credential slots, oauth-authorize clients, credential-connect requests, every operator credential operand, key forms, prefixes, os/send segment encode and scope values and credential segments, and credential-status and credential-forget effects. Each visitor is a closure passed as &mut dyn FnMut, a trait object, which allows different closures behind one function signature at the cost of a dynamic call.

Each check has the same pattern: find the operand, read it as a config knob, check the knob is in the secrets list, and push a CredentialNotSecret violation if not. Key forms must be one of the allowed literals, prefixes must be literal strings that do not start with an at sign, and segment encode and scope must be known names from SegmentEncode and SegmentScope, defined in the os module elsewhere. At the end, if the trait has any secrets, scan_reads looks for reads of a secret anywhere else.

```mermaid
flowchart LR
A[secret_flow_violations] --> B[check_expr]
B --> C[each_call walkers]
B --> D[scan_reads]
C --> E[violations]
D --> E
```

## Tree walkers and slot discovery
Lines: 367-552
each_http_call and each_call visit every call form whose first element is a given head. They recurse through arrays and objects with a visitor closure, using explicit lifetimes 'a so the visited slices borrow from the original expression. authorize_client, push_client_slots and oauth_client_slots find client credential slots, and scan_client_reads checks the other fields of a client object. each_credential_effect walks credential-status and credential-forget.

credential_slot_values gathers every credential slot of an http call by scheme, including oauth client slots, token-exchange body fields that are slot objects, and a rotate credential. effect_credential_slots gathers the slots outside http calls. The public credential_slots_in exposes that one walk, with a comment saying the sandbox manifest and credential declarations derive from it.

declared_credentials_in returns two lists, the sorted and unique credential names a trait names, and the slots whose name is only known at run time, using the SlotCredential enum below.

## Credential operators and os/send segments
Lines: 553-752
SlotCredential is a Copy enum with a lifetime: None, Named(&str) and Computed. slot_credential_in decides which one applies: an empty name is None, a literal is Named, a secret knob uses its string default, and anything else is Computed because it is only known at run time.

CredentialOperand and KeyForm are structs describing an operator whose operand names a credential. The static table CREDENTIAL_OPERATORS lists hash/scrypt, hmac/sha, the signing operators for ECDSA, RSA and Ed25519, hash/pbkdf2, hash/md5-credential and credential/byte-length. The comment says the kernel, the secret-flow rules and the credential declarations all read this one table, so a new operator is declared once. applies takes an impl Fn closure that reads a literal operand to decide whether the key form says credential.

OS_SEND_SEGMENT_SLOT and the os_send helpers describe os/send payload segments, objects with bytes and a credential, where an empty credential name means bytes alone. credential_entry, credential_operand, each_operator_key_form, each_operator_prefix and each_operator_credential find matching call forms in the tree.

```mermaid
flowchart LR
A[CREDENTIAL_OPERATORS] --> B[credential_entry]
B --> C[credential_operand]
B --> D[each_operator_prefix]
A --> E[each_operator_key_form]
```

## Slot checks and scanning for stray reads
Lines: 753-896
check_credential_slots reports each http credential slot that is not a secret knob. is_secret_read tests whether a string is an @config read of a secret knob, taking only the first path segment.

scan_reads is a recursive match over a JSON value. A string that reads a secret is an OutsideAuth violation. For arrays it works out what kind of call it is, then for each element chooses with a match on a tuple of flags: oauth client objects, credential-connect requests, os/send segments, the credential operand itself and http requests get special handling that skips the legal leaf, and everything else recurses. This is how the rule that a secret may appear only in a credential slot is enforced.

scan_connect_reads, scan_segment_reads and scan_request_reads handle the nested shapes. scan_request_reads in particular skips credential slots of each auth scheme, token-exchange body slot objects, oauth client slots and the rotate credential while scanning everything else.

## Declared program credentials
Lines: 897-941
ProgramCredential is a serialized record with a group (the orbital name), an env_var (the secret knob's default, which is the credential name) and a description, using camelCase through serde.

program_credentials walks every orbital and trait, uses credential_slots_in to find slots, resolves each bare @config.knob to a secret knob with a non-empty string default, and records each group and env var pair once. let-else statements with continue skip anything that does not qualify, and a closure is_secret keeps the type check in one place. Hosts and tooling use this to know which environment secrets a program needs.

## Tests for http slots and token exchange
Lines: 942-1146
The tests build small programs with serde_json::json! and a helper codes that returns the violation codes. They check declared credentials for literals, secret defaults and computed slots, that non-secret slots are reported for each auth scheme and secret knobs in every slot are clean, and that rotate credentials and token-exchange body slots must be secret knobs while a bare secret in a body is outside auth. Slot objects are legal only where a slot is expected, scoped slot objects are accepted, and malformed ones are reported.

OAuth tests show client secrets accepted in client, clients and oauth-authorize, non-secret ones reported with the exact slot name such as clients.g.clientSecret, and a secret read in any other client field still reported as outside auth.

## Tests for effects, operators and os/send
Lines: 1147-1456
These tests cover declared credentials for OAuth clients, secret reads in set effects, headers, guards and ticks, the path text of a violation, the credential-status and credential-forget effects, credential-connect slots and the scrypt salt. A loop over CREDENTIAL_OPERATORS checks that every operator takes a secret knob in its slot and nowhere else, which is the benefit of a single table.

Further tests pin the hmac key form literals, literal-only prefixes, os/send credential segments with encode and scope literals, programs without orbitals, credential_slots_in no longer reading http calls, and program_credentials listing secret knobs that os/send segments read, without matching a literal to a knob default.

Other code in the crate and the compiler call secret_flow_violations during validation and use credential_slots_in and program_credentials for sandbox manifests and deployment configuration. Those callers are defined elsewhere.
