## What this file is for
Lines: 1-16
This module validates pages in the compiler's validation phase. Its header says it was ported from a TypeScript page validator. In this version the public validation entry, validate_all_pages, only runs validate_protocol_pages and merges the result into the ValidationContext. Page path uniqueness is no longer checked here, because a lint in the standard library owns it, as a test comment later in the file says.

The imports show what it leans on: expression typing helpers from the sibling effect module, the error types from the parent, the protocol table from orbital_core_base, and the schema types for pages, traits and expressions.

## Reachability signals
Lines: 17-231
A page is reachable when something links to it. ReachabilitySignals is a struct of two HashSets: literal href strings and navigate effect targets. It is collected once across the whole schema, because a shell in one orbital can link to a page in another.

literal_href returns an Option of String. It accepts a plain string that does not start with an at sign, or a str/concat call whose parts are all literal strings. The collect call into an Option of String is worth noting: collecting an iterator of Options gives None if any item is None, and the question mark then leaves the function early. The final then_some turns an empty path into None.

collect_href_strings is a recursive walk over an SExpression. It uses a match on the enum variants Object and Array and records the href and navigatesTo keys. collect_navigate_targets does the same for effects, recording the target of a navigate effect or the literal first segment of a str/concat target.

collect_reachability_signals gathers these from the app sign in route, trait config defaults, render-ui payloads in transitions and ticks, and, when the program uses the pages sigil, every root page that has a label. reachability_targets is the crate visible function that returns the sorted, deduplicated list so lazy pages can record it. mentions_pages_sigil and schema_uses_pages_sigil detect the sigil with recursive any calls and a closure named config_uses.

```mermaid
flowchart LR
A[Trait config] --> D[collect_reachability_signals]
B[render-ui effects] --> D
C[navigate effects] --> D
D --> E[reachability_targets]
```

## Typing protocol page addresses
Lines: 232-356
literal_of resolves an address value to a literal. A config reference is replaced by the default of the knob, read first from the orbital and then from the app. The lifetime a ties the returned reference to the inputs, so no copy is needed. It uses Option combinators and_then, or_else and filter.

config_types builds a BindingTypes value from the knobs of the schema and the orbital, mapping each to an OIR type, with unwrap_or_else giving an erased type when the type cannot be built.

address_problems compares a page address record with the protocol row. It reports an address where the protocol takes none, a missing record, an extra key, a missing required field, and a field whose expression type is incompatible. It returns a Vec of String messages, and each let-else early return keeps the happy path flat.

## Grants and the public check
Lines: 357-466
grant_problem returns an optional pair of error code and message. It matches on the GrantKind of the protocol row: a Stdio endpoint needs both in and out, and a NetListen endpoint needs a literal host and port that a net listen grant covers. When the host and port are not literal, or not config knobs with defaults, it returns PageAddressInvalid, because the grant could not be checked exactly.

validate_protocol_pages goes through each non spec orbital and each inline page that is not a route. It finds the protocol in the table, and an unknown name gives PageUnknownProtocol with valid values listed. It then adds address problems and any grant problem, with a suggestion on how to declare the grant.

```mermaid
sequenceDiagram
participant validate_protocol_pages
participant address_problems
participant grant_problem
validate_protocol_pages->>address_problems: spec and page
address_problems->>validate_protocol_pages: problems
validate_protocol_pages->>grant_problem: spec and page
grant_problem->>validate_protocol_pages: code and message
```

## Unit tests
Lines: 467-598
The tests module builds expressions by hand. The tests show that an href made of literal strings counts as that path, a plain string href still counts, and a concat with a binding, a nested expression or only an empty string counts as nothing. A last test builds two pages with the same path and checks that the OIR validator now says nothing about the path.

## Endpoint tests
Lines: 599-885
endpoint_tests builds whole schemas as JSON with the json macro and runs validate_all_pages. Helpers like trait_json, orbital, route and endpoint assemble them. The tests cover route pages and traits that draw nothing, an http endpoint needing a covering net listen grant, config knob addresses read through their defaults, a knob without a default being refused, addresses typed against the protocol row, a protocol that takes no address, stdio grants, and unknown protocols.

How the crate uses this file: the validation phase calls validate_all_pages, and other code in the crate calls reachability_targets. The effect helpers, ErrorCode and the protocol table are defined elsewhere.
