## What this file is for
Lines: 1-36

This module decides whether a resolved program may become a chrome extension and extracts the facts the backend needs. It runs on the program's .orb JSON before any file is written. The rules: the service worker is the only host, so every called service must declare a browser runtime, every persistent entity must live in the browser, and the sites the program reads come from the match values of its browser tab effects, never from a guess.

ChromeProgram is a struct with derive attributes Debug, Clone, PartialEq and Eq. It holds host_patterns, uses_tabs, uses_tab_capture, services, embeds_on_device, egress_patterns, egress_origins, uses_credentials and uses_identity. Each field carries a doc comment saying which permission or file it later causes. Plain data with derived equality makes it easy to assert on in tests.

## Errors and the entry point
Lines: 38-184

ProgramError holds a static string code and a message String, and implements Display by hand with the write! macro so it prints as code colon message. The code is a &'static str because the set of codes is fixed at compile time.

check_program takes the program as a borrowed serde_json Value and a HashMap of service names to runtimes. It returns Result of ChromeProgram or a Vec of ProgramError. Returning every error at once, instead of stopping at the first, is a design choice: it collects into a mutable errors vector and decides at the end with errors.is_empty().

It keeps BTreeSet collections for patterns and services, which deduplicate and sort, so output is deterministic. First it walks the egress entries, using a chained Option expression with and_then and map; a bad entry yields ORB_SHELL_EGRESS_ENTRY_INVALID. Then for each orbital it rejects a persistent entity without the browser flag with ORB_SHELL_SERVER_ENTITY_UNSUPPORTED. For each trait it calls collect_operator for credential, consent, embed and every TabOp variant, setting the boolean flags with the compound operator |=. Tab operations in TAB_MATCH_OPS read their match through resolve, and unresolvable ones give ORB_SHELL_TAB_MATCH_UNRESOLVED. The nested Some of Some match shows a pattern matching idiom on an Option of Option.

Each call-service form is checked: the service must declare the browser runtime via declares_runtime, which comes from orbital_core_base, otherwise the code SERVICE_RUNTIME_UNSUPPORTED is reported and the loop continues. Finally a program with no page at the path slash gets ORB_SHELL_ROOT_PAGE_MISSING.

```mermaid
flowchart LR
A[program Value] --> B[check_program]
B --> C[ChromeProgram]
B --> D[ProgramError list]
```

## Helper functions
Lines: 186-245

egress_match_pattern splits an origin at the scheme separator with split_once and the question mark operator, which returns None early if the separator is missing. It accepts only http and https, rejects paths, queries, credentials and spaces, drops the port, and keeps bracketed IPv6 hosts. The result must pass is_match_pattern from orbital_core_base.

resolve reads a match value: either a literal pattern or an at-config reference whose default is read from the trait config. The function threads Option through with question marks. The returned String is validated before it is accepted.

collect_operator is a recursive walk over JSON. It matches on the Value enum: an array whose first element equals the operator name is pushed, and every child is visited; an object's values are visited. The signature uses a lifetime a so the collected references borrow from the input value, avoiding clones. array and string are small helpers that return an iterator or a borrowed str with defaults, using impl Trait in return position to hide the iterator type.

```mermaid
flowchart LR
A[collect_operator] --> B[collect_call_services]
C[resolve] --> D[is_match_pattern]
E[egress_match_pattern] --> D
```

## Tests
Lines: 247-575

The test module builds small programs with the json! macro through helpers such as program, local_entity and trait_with. Tests cover accepted programs with literal and config patterns, capture versus query tabs, embed versus prompt, services without browser runtimes, credentials and consent, egress parsing edge cases, missing root pages, server entities, and bad patterns. Tests named control show the contrasting case that must not trigger a rule.

## How the crate uses it
Lines: 575-575

shell.rs calls check_program and passes the resulting ChromeProgram to the ChromeBackend, which turns each flag into permissions and files. The re-exports in lib.rs make check_program, ChromeProgram and ProgramError the crate's public face for validation.
