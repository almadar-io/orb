## What this file is for
Lines: 1-75
This file holds two checks from the effect validation group. The first reads literal browser tab requests, the calls whose names start with browser/tab, and parses them the way the kernel's own tab call parser does, so a request the kernel would refuse is reported at validation time. The module comment says the shape rules, such as a closed key set, are owned by a standard library lint, so this file only handles requests whose keys are declared and whose values hold nothing only run time knows.

The first helpers are walkers. is_dynamic says a string starts with an at sign, a question mark or a dollar sign. visit_effects takes a trait definition, a path and a mutable trait object closure of type dyn FnMut, and calls it with every guard and effect of every transition and tick along with a JSON style path built with format!. each_call_of is generic over a lifetime a and recursively visits arrays and object values, calling the closure for any array whose first item equals the head name. is_literal says a value holds no binding and no operator call, using all over items and fields.

```mermaid
flowchart LR
A[visit_effects] --> B[each_call_of]
B --> C[is_literal]
C --> D[check_tab_request]
```

## Checking tab requests
Lines: 77-135
check_tab_request starts with let-else chains that exit early unless the head names a TabOp and the second item is an object. It returns without a finding when a key is not one the op declares or when the request is not a literal, since those cases belong to the lint or to run time. Otherwise it converts the request into a Value and calls parse_tab_call from the core base crate with a WatchScope. A parse error message becomes a TabRequestRefused finding.

validate_browser_calls is the crate visible entry. It computes the external inputs of the schema once, then for each inline trait finds the owning orbital by comparing the trait pointer with std::ptr::eq, builds a WatchScope that borrows the orbital name, trait name and inputs, and visits every effect for each TabOp in TabOp::ALL. The closure captures the result by mutable reference, which is a closure borrowing example.

```mermaid
sequenceDiagram
participant V as validate_browser_calls
participant C as check_tab_request
participant K as parse_tab_call
V->>C: call and scope
C->>K: op and value
K-->>C: Ok or message
C-->>V: TabRequestRefused
```

## Mixed residence of one dispatch
Lines: 137-201
validate_dispatch_residence checks that one transition or tick does not reach both browser stored rows and server work, which the client role kernel refuses. The function takes the schema and a map of entity definitions and builds a Residence value from the entities.

For each inline trait it builds an iterator of arms, chaining the transitions mapped to a tuple of path, event and effects with the ticks mapped to a similar tuple. The two map closures return different slices from different sources, so as_deref and unwrap_or_default and as_slice are used to make both the same type. For each arm it folds over the effects with try_fold, starting from a set holding the empty leg touch, computing for each effect the next set of touches and combining every pair with a then method. The closure returns a Result, and the turbofish Ok::<_, LanguageDataError> fixes the error type. A language data fault becomes a finding and the loop continues. If any resulting touch is mixed, the function adds a DispatchMixedResidence finding that tells the author to split the dispatch with an emit and a listen.

The validation module for effects calls both public functions, and each_call_of and visit_effects are visible to sibling modules in the effect folder.
