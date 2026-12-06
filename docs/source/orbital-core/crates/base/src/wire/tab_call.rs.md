## What this file is for
Lines: 1-44
This file is the one parser for a browser tab call. The module comment says the kernel runs a call on it and orb validate reads a literal call with it, so one set of rules serves run time and check time. Every key a request may carry is closed, every value is typed, and the visual treatments, hide, blur and so on, become the inline styles the content script sets, so the page script holds no rule.

It imports the tab types from the sibling tab module, ExternalInput and a find_input_by_address function from other crate modules, Value and ValueMap, and the url crate. TREATMENTS is a constant array of five static strings, with its length in its type.

WatchScope holds the calling trait's position and the program's declared inputs. Its fields are references, and the struct has a lifetime parameter, a, that says the scope cannot outlive the strings and slice it borrows. TabCall pairs an accepted plan with an optional key. TabPlan is an enum with one variant per accepted operation, each carrying exactly the typed fields the host ask will need, such as a tab number, a selector, fields and a limit. A plan is the result of checking, so later code never handles a raw request.

```mermaid
flowchart LR
A[Request Value] --> B[parse_tab_call]
B --> C[TabPlan]
C --> D[TabCall]
B --> E[Refusal text]
```

## parse_tab_call
Lines: 46-196
parse_tab_call takes the op, a borrowed request Value, an optional borrowed WatchScope and an optional key. It returns Result of TabCall or String. It starts by turning the request into an object with ok_or_else and the question mark operator, then matches on the op. Every arm begins with closed, which refuses any unknown key, using the op's request_keys from the tab module.

List reads an optional match pattern. Open parses the URL with Url::parse, appends params as query pairs through query_pairs_mut, and, if a match is given, refuses a URL outside it before any host is asked. Close and Navigate read a tab number and, for Navigate, check the URL parses. Query reads a selector, the fields and optional limit and wait, converting the limit with u32::try_from. Watch needs the scope, checks the match pattern, reads selector and fields, and resolves the event address to a declared input with find_input_by_address, refusing an address no input has declared. It derives a watch id and builds a TabDelivery from the input.

Apply uses parse_treatment. ApplyMany checks that items is an array and goes through each item with enumerate, so messages can name items by index, builds a closed check on each item and groups the treatments by tab with iter_mut and find. Act looks up the action by comparing as_str over TabAction::ALL, and requires text for the type action. Capture reads a format that defaults to PNG, and accepts quality only for JPEG and only from 0 to 100. The final line builds the TabCall, mapping the key from str to String.

The match is exhaustive over TabOp, so adding an op forces an arm here. The question mark operator is used on nearly every line, so the first refusal ends the call with its message.

## Field readers
Lines: 198-303
closed refuses any key outside an allowed list and names the allowed ones. present returns a field only if it exists and is not null, with a lifetime a tying the result to the map. text, opt_text and opt_flag read a string, optional string or optional bool. whole accepts an integer that is non-negative and under the exact-integer limit, using as_int, u64::try_from and filter. tab_id and opt_count build on it. opt_pattern validates a match pattern, opt_text_map reads a map of names to strings, collecting an iterator of Results into one Result, and selector refuses an empty selector.

template_references scans a template byte by byte for names in braces, accepting letters, digits and underscores that do not start with a digit, and returns them as strings. It does not use a regular expression: it works on the bytes with index arithmetic, and a lone brace is skipped.

## Fields, treatments and watch ids
Lines: 305-395
parse_fields reads a map of field name to a spec object, closes the spec keys, and builds a TabField for each. A second loop checks templates: a field cannot be both a template and a selector or attribute read, every name a template refers to must be a declared field, and a template cannot refer to another template. The checks use find, a let-else with continue, and a match with guards.

treatment_apply returns Option of TabApply. A local closure named style builds a one-element vector of TabStyle. A match on the treatment name yields the styles and label: hide sets display none, blur sets a filter, highlight sets an outline, label shows only a label, restore clears everything, and an unknown name returns None through an early return. parse_treatment reads the treatment, element id and label, and turns None into an error that lists TREATMENTS.

watch_id_of makes a watch id from what the watch watches. It builds a JSON array of the caller, pattern, selector, fields and address with serde_json::json, turns it into text, and runs the FNV-1a hash over the bytes with wrapping_mul, which wraps on overflow instead of panicking. The id is w- followed by eight hex digits. The comment says this makes a restarted host attach the same watch under the same id.

```mermaid
sequenceDiagram
participant P as parse_tab_call
participant F as parse_fields
participant T as template_references
participant W as watch_id_of
P->>F: fields map
F->>T: template text
T->>F: names
P->>W: scope and fields
```

## Match patterns, tests and use
Lines: 397-456
matches_pattern applies Chrome match semantics to a real URL. all_urls matches any of four schemes. Otherwise it checks the pattern with is_match_pattern, splits scheme, host and path, parses the URL, checks the scheme, then the host in its three forms, and finally matches the path plus query against the pattern's path with glob_matches. glob_matches splits on stars, uses a slice pattern, let [first, rest @ ..], to take the first piece and the rest, strips the first as a prefix, finds the middle pieces in order and requires the last to end the text.

The tests, from line 458, check match patterns, glob anchoring, that Open refuses a URL outside its match before asking, a table of closed and typed refusals with the expected message fragment, a table of valid requests, field template validation, template references, watch refusals and the treatment styles. Helper functions build values from JSON and external inputs.

Elsewhere in the crate, the effect executor and orb validate call parse_tab_call. The Effect::BrowserTab variant holds the TabOp and the raw request that this parser later checks, as the comment in effect.rs says. Those callers are defined elsewhere.
