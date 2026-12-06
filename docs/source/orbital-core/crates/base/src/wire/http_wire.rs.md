## What this file is for
Lines: 1-74
This file holds the wire types and checks for the kernel's http operator: methods, credential slots, retry policy, grant requests, refusals, URL splitting and address checks. It has no module comment, so the purpose comes from its contents. The kernel validates what a program asks the http operator to do, and hosts do the raw network work. The file uses IpAddr types from core::net, serde, Value, ValueMap and OirType, which are defined in other modules.

HttpMethod is a Copy enum of five verbs serialized as uppercase, with an as_str method that returns a static string. SecretScope is App or User, with App as the default, and is_app is used by a serde skip attribute. CredentialSlot holds a credential name and a scope, and the scope is skipped on write when it is App. Two From implementations, one for a string slice and one for a String, build a slot with the App scope. Implementing the From trait lets callers write into and gets conversion for free.

## Retry rules
Lines: 76-212
RetryOn is an enum with six class variants and Status holding a u16. ENTRIES is an associated constant holding the error message. status builds a Status only for codes 100 through 599, using a range contains test and then_some. tag returns the wire text for class variants and None for Status. from_tag searches an array of the class variants, using into_iter and find. matches takes a RetryOutcome and returns whether the rule fires, with a match on the pair of values. Matching on a tuple is how the code says which rule pairs with which outcome.

RetryOn writes its own Serialize and Deserialize instead of deriving. Serialize writes a number for Status and a string for a class, and calls expect on tag because class entries always have one. Deserialize reads a serde_json Value first, then accepts a string tag or a number in range and otherwise fails with a custom error. A hand-written impl is needed here because the wire form mixes strings and numbers in one field.

RetryDelay is an untagged enum of Backoff or Schedule, with renames for the field names. HttpRetry holds max, a list of rules, the delay flattened into the same object through serde flatten, and an optional cap for attempts with no response. RetryOperand and RetryOutcome are plain enums: an operand may be a literal, a type, items or unresolved, so the same check can run on a value or on a type at compile time.

next_delay takes a mutable counter and an outcome. It returns None when attempts are used up, when the no-response cap is hit, or when no rule matches. Otherwise it computes a delay. For a schedule it indexes the list, using the question mark on the Option. For backoff it uses checked_shl to double per attempt, saturating_mul to avoid overflow, and u64::MAX once the shift passes the width, and 0 when the base is zero. Then it increments the attempt.

```mermaid
flowchart LR
A[RetryOn] --> B[HttpRetry]
C[RetryDelay] --> B
D[RetryOutcome] --> E[next_delay]
B --> E
```

## Grants, refusals and URL splitting
Lines: 214-424
GrantRequest holds a method, headers, a timeout and an optional retry for an auth grant call. GrantMethod is Get or Post, with Post as the default. is_driver_owned_header tests whether a header is authorization or content-type, using eq_ignore_ascii_case, because those are owned by the kernel.

HttpRefusal is an enum with four variants: EgressDenied, OriginEscape, CredentialMissing and Invalid. Its message method formats each. check_http_path rejects a path that does not start with a slash, starts with two, contains a backslash or contains a fragment, so a request cannot leave its declared origin.

OriginParts holds a scheme, host and port in private fields, with a hand-written PartialEq and read-only accessor methods. Private fields with public getters keep every instance made by the parser in this file. split_url takes the text of a URL and returns Option of the origin parts and the remaining text. The return type shows a lifetime-free borrow: the remainder is a slice of the input. It finds the end of the authority by searching for one of several characters, rejects an at sign or a space, handles a bracketed IPv6 host and an optional port, lowercases the host, and returns None for an empty host. Only http and https are accepted, with default ports from http_default_port. parse_egress_entry and parse_origin accept only an origin with no remainder, and parse_origin_prefix also returns a clean path prefix with no dot segments.

```mermaid
sequenceDiagram
participant C as Caller
participant S as split_url
participant O as OriginParts
C->>S: URL text
S->>O: scheme host port
S->>C: origin and remainder
```

## Field readers and the retry check
Lines: 381-697
invalid is a generic helper that builds an Err of Invalid from anything that converts into a String, with a type parameter T so it fits any return type. closed_keys refuses a map with a key outside an allowed list. text_field, parse_slot_object, parse_credential_status_slot, whole_number, the header checks, parse_http_headers, parse_timeout_ms, parse_delay_ms and parse_grant_request are small readers that turn a Value into a typed result or a refusal. is_header_name checks the token characters allowed by the HTTP standard, and is_header_value refuses control characters. parse_grant_request calls map(parse_retry).transpose() to turn an Option of Result into a Result of Option, a common idiom with the question mark.

RetryOperand gets methods whole, list and rule. Each returns Result of Option: Some is a concrete value, None means the operand is typed or unresolved so the check cannot finish yet, and Err means it is wrong. These calls use oir_type_satisfies from the type_compat module, defined elsewhere, which lets the same validation run on a value that is only known by its type.

HttpRetry::check_partial is the long check. It rejects unknown keys, reads max, on and exactly one of backoffMs or scheduleMs, checks the schedule length equals max, bounds noResponseMax, and returns Some only when every part is concrete. parse_retry wraps literal values into operands and calls it.

## Network address checks and tests
Lines: 699-786
credential takes a function reference, a dyn Fn trait object, that looks up a secret for a slot, and returns the secret or CredentialMissing. v4_public and v6_public return false for loopback, private, link-local, unspecified, multicast, broadcast and shared ranges; v6_public classifies an IPv4-mapped address by its IPv4 part. A slice pattern, let [a, b, ..] = ip.octets(), takes the first two bytes. is_public_address matches on IpAddr to pick one.

A test module retry_backoff_tests sits between functions. It checks that the doubling saturates at u64::MAX once the exponent reaches 64, that earlier powers are exact and that a zero base stays zero. origin_allowed is the last function: it splits the target, parses each egress entry with filter_map and checks whether any equals the target in scheme, host and port.

Hosts and the http operator elsewhere in the crate use these types and checks. Their code is not shown here.
