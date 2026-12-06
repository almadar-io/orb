## What this file is for
Lines: 1-84
This file is the exhaustive test generator of the compiler's testing module. Given a compiled module in the intermediate form (an OirModule), it builds test cases for every trait's state machine without running anything. The module comment names four kinds: transition matrix tests, guard enforcement tests, invalid transition tests and journey tests.

The top of the file imports types from orbital_core_base, such as OirTrait, OirExpr and OirTransitionFrom, and brings in serde's Serialize. The result types derive Serialize with rename_all set to camelCase, so a derive macro generates the JSON conversion code at compile time and the field names follow JSON style. TraitTestResult holds a trait name, counts and a Vec of TestCase. TestCase carries the state to start from, the event, the expected state, and optional payload and entity data. The optional fields use skip_serializing_if, so empty ones do not appear in the output.

TestCategory is a plain enum with five variants: Transition, GuardBlock, GuardAllow, InvalidTransition and Journey. It derives Copy, PartialEq, Eq and Hash, which lets values be compared and used as map keys. A hand-written Display implementation turns each variant into a short label with a match, and a match must cover every variant or the compiler rejects it. JourneyStep is the small record of one event and the state it should reach.

```mermaid
classDiagram
TraitTestResult --> TestCase : tests
TestCase --> TestCategory : category
TestCase --> JourneyStep : setup path
```

## The shared stepper resolve_transition
Lines: 85-130
resolve_transition is a free public function that answers one question: from this state, with this event, payload and entity, which state does the machine end in. It returns Option of String, where None means no transition fired. Option is the standard way to say a value may be absent, and callers must handle both cases.

The function builds a BindingContext, sets the payload and entity on it by converting serde_json values into the runtime Value type with from_json_value, and creates an Evaluator. Both come from orbital_core_eval, so the test generator does not carry its own guard logic. The doc comment says this is the one place that decides what an event does, shared with the test executor so the two cannot disagree.

It loops over the trait's transitions with an iterator chain: filter keeps those whose event matches and whose from field matches the current state, in declaration order. For each one it evaluates the guard with evaluate_guard_oir. The call returns a Result, and unwrap_or(true) turns an evaluation error into a pass, which is the permissive rule the comment states. The first passing transition wins and its target state is returned as a clone, because the function only borrows the trait and must hand back an owned String.

## The generator and its public flow
Lines: 131-218
ExhaustiveTestGenerator is a struct holding a shared reference to an OirModule. It has a lifetime parameter 'a, which tells the compiler the generator cannot outlive the module it borrows. The impl block repeats that lifetime, and new simply stores the reference.

generate_all_tests maps over the module's traits and collects TestCase lists into a Vec. generate_trait_tests does the real work for one trait. It builds an adjacency map, collects state names as string slices, and finds the initial state by looking for a state flagged is_initial, falling back to the first state and then to the text idle. Chained unwrap_or calls express that fallback. It then extends one Vec with the output of the four generator methods and finally builds a TraitTestResult. The passed and failed counts are left at zero and the comments say a runner fills them in.

build_adjacency_map returns a HashMap from a state name to a list of tuples of event, target state and whether a guard exists. A match on OirTransitionFrom expands a Single, Multiple or Any source into a list of from states, where Any means every state. The entry call with or_default creates the empty list the first time a key is seen.

```mermaid
flowchart LR
A[generate trait tests] --> B[build adjacency map]
A --> C[transition tests]
A --> D[guard tests]
A --> E[invalid tests]
A --> F[journey test]
```

## Transition, guard and invalid tests
Lines: 219-401
generate_transition_tests walks each transition and each state it can start from. For each one it synthesizes a payload and entity data that satisfy the guard, then calls resolve_transition. It only emits a test when the result equals the transition's own target. That skips transitions shadowed by an earlier sibling and guards that can never be satisfied, so the generated expectations match what the machine really does. The check compares an Option of String with Some of a borrowed str through as_deref, which turns Option of String into Option of a string slice without moving anything. The test records a setup path found by breadth-first search.

generate_guard_tests handles only guarded transitions. For the block case it resolves the event with an empty payload. When that leaves the machine in place, or finds nothing, it emits a GuardBlock test that expects the same state. map_or(true, ...) means a missing result counts as a clean block. For the allow case it again requires that this transition is the one that fires, and uses continue to skip otherwise.

generate_invalid_tests goes state by state. It collects the events that are valid there into a HashSet, using a closure inside filter that matches on the from field. Every event declared on the trait that is not in that set becomes an InvalidTransition test that expects the machine to stay put. The data is cloned into each test case because every TestCase owns its fields.

## Journeys, paths and guard synthesis
Lines: 402-900
generate_journey_test calls build_journey and returns an Option of TestCase. A name saying skipped is used when any step's event has a guard, so the runner knows the walk is not fully executable. The event field is the step events joined with an arrow, built with map, collect into a Vec and join.

get_from_states expands a transition's source into owned Strings. find_path_to_state is a breadth-first search using a VecDeque as the queue and a HashSet of visited states. Each queue item pairs a state slice with the path so far, and the path is cloned when extended. When the target is reached it returns that path, and it returns an empty Vec if none exists or start equals target. build_journey greedily walks to unvisited states, falling back to the first edge, and stops after twice the number of states so it cannot loop forever.

The rest of this part synthesizes inputs that satisfy a guard. generate_valid_guard_payload fills a JSON map through extract_guard_requirements, which matches on the expression shape. For And it recurses on both sides, for Or it recurses on both too, and for Eq it uses a literal. Ne produces a different value through generate_different_value, and Gt, Ge, Lt and Le pick numbers beside the literal threshold. The entity version, extract_entity_requirements, does the same for entity bindings. insert_nested writes a value at a path of keys, creating intermediate objects, and is a recursive associated function without self. The helper functions extract_literal_value, extract_literal_number and extract_payload_path each use a match with a catch-all arm to return None for shapes they do not handle.

```mermaid
flowchart LR
A[extract guard requirements] --> B[extract literal value]
A --> C[extract payload path]
A --> D[insert nested]
A --> E[ratio and length helpers]
```

## Length and ratio guards
Lines: 901-990
The last methods of the impl handle two guard shapes where neither side of the comparison is a plain field. as_array_len recognises a call to one of several length function names with one argument. len_assignments builds an array of the right size to make a comparison against a threshold true. It uses a let else statement, which exits early with an empty Vec when the pattern does not match, and a match on the operator picks the array length, for example one more than the threshold for greater than.

as_division recognises a division in either operator form or call form, and as_binding returns the root and path of a binding. ratio_assignments fixes the denominator at 100 and solves the numerator for the threshold, so a guard like current over max at least 0.85 is met. Each result is a tuple of the binding root, the path and a JSON value, so the payload and entity synthesizers each keep the parts that belong to them. The comment explains that a band of two comparisons works by letting the later, tighter bound overwrite the numerator.

```mermaid
flowchart LR
A[ratio assignments] --> B[as division]
A --> C[as binding]
D[len assignments] --> E[as array len]
D --> C
```

## Unit tests and how the crate uses the file
Lines: 991-1136
The tests module is compiled only for test builds because of cfg(test). It imports everything from the parent with use super::star and adds IR types. create_simple_trait builds a two-state trait named TestTrait with START and STOP events using struct literals, and create_test_module wraps traits in an OirModule. Both fill every field by hand, which shows how many fields the IR types have, though their meaning is defined in orbital_core_base.

Three tests check the generator. One expects two Transition tests for the simple trait, one expects a one-step path from idle to active with the event START, and one expects the journey to reach active. They call private methods directly, which works because a child module can see its parent's private items.

The rest of the crate uses this file in two ways, based on what the file says about itself. The generator produces the test cases for the test command, and resolve_transition is public so the executor behind test --execute can reuse the same stepper. How the module is declared and which crate paths call it is defined outside this file.
