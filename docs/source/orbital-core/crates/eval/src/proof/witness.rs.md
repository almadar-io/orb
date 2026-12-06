## What this file is for
Lines: 1-107
This file does witness search: given a guard expression, it builds a payload that makes the guard come out true or false, as wanted. The verify planner uses it to find the events it should fire. The module comment says the code was moved unchanged from the runtime planner, and that the planner builds the Declared context the search needs.

The first functions are small. is_binding tests for the at sign prefix, and is_literal tells literal values from bindings. const_truth folds a guard to a constant when no binding remains, returning an Option<bool>. It handles equality over two literals, not, and the short-circuit rules of or and and, where one true operand makes an or true and one false operand makes an and false. The closure literal_pair shows a closure that captures the argument slice and matches it with a slice pattern.

conform_payload clones a base JSON payload, runs solve_guard on it and returns the payload only if solving worked, using the bool method then_some. Declared holds what the event declares about its payload: the types by field, the base payload, an optional seed id, and the row each array-typed field holds one of. Its two private methods give the value a bare payload condition needs, only for boolean or untyped fields, and the value of a row-typed field.

## The guard solver
Lines: 109-181
solve_guard is the central recursive function. It takes the expression, a wanted truth value, a mutable payload and the Declared context. A bare payload path gets a witness from condition_witness and is written with set_payload_path. For an array it matches the operator. not flips the wanted value. For and and or, a bool all says whether every operand must be steered: and wanting true, or wanting false. In that case all operands are solved, and for an and the field intersections are applied. Otherwise any one operand will do, and the code tries each on a clone of the payload, keeping the first success. This clone-and-commit approach keeps a failed attempt from leaving partial changes. Comparisons, membership forms, quantifiers, if and let are routed to helper functions, and everything else returns false.

```mermaid
flowchart LR
A[solve guard] --> B[solve comparison]
A --> C[solve membership form]
A --> D[solve quantifier]
A --> E[solve if]
A --> F[solve let]
```

## Candidate sets and payload paths
Lines: 183-309
candidate_set finds the finite set of values one payload field may take for a guard to pass, either the keys of a literal map used with object/has, the keys whose values match in an object/get comparison, or a single literal. apply_field_intersections collects these sets per path inside an and and picks a value in the intersection, or removes the field if there is none, rather than guess. The code uses iter_mut with find to update the entry in place, and retain to compute an intersection.

remove_payload_path and set_payload_path, later in the file, edit nested JSON through mutable references. sexpr_is_bool checks a value against the wanted boolean, absent_key builds a key that is not in a list by appending underscores in a loop, and split_payload_arg returns a payload path and a literal collection in either argument order. Its named lifetime a ties the returned reference to the inputs.

## Membership forms
Lines: 311-458
solve_membership_form handles object/has, object/get, array/includes, str/startsWith, validate/url, validate/required and grid/in-bounds. It matches on the pair of operator name and argument slice, with slice patterns for each arity. For object/has, a wanted true picks the first key and a wanted false picks an absent key. For str/startsWith, a true value appends a mock suffix and false prepends not. For validate/required, a scalar field gets a mock string, while a row-typed field gets a row of its type through the Declared context. For grid/in-bounds it sets a position inside or outside the grid and refuses an empty grid when inside is wanted. Each arm returns a bool saying whether it succeeded, and the let-else form returns false early when the shape is wrong.

## Quantifiers, if and let
Lines: 460-731
rename_var renames the quantifier variable to the payload root, so a predicate over each element can be solved as a payload of its own. solve_quantifier handles array/some and array/every. For a literal list, literal_elements reads the elements the way the evaluator does, so an unknown leading string counts as a value and not a call, and solve_literal_quantifier steers each element by substituting it into the predicate with substitute_var. For a payload list, it builds a one-element witness or violator list, or an empty list for a false some.

solve_if says that an if is true when the condition and then-branch hold or the negated condition and else-branch hold. It first checks constants with const_truth to skip arms that cannot work, and tries each arm on a clone. substitute_var replaces a name in an expression, with care to stop at an fn that rebinds the same name, and to handle dotted paths and object lookups. solve_let substitutes each binding into later ones and into the body in two nested loops and then solves the body.

```mermaid
flowchart LR
A[quantifier] --> B[literal elements]
A --> C[payload list]
B --> D[substitute var]
C --> E[rename var]
D --> F[solve guard]
E --> F
```

## Paths, literals and comparisons
Lines: 733-900
payload_path parses a text like payload.a.b into a vector of segments, using the bool then to return None for an empty rest. set_payload_path walks or creates nested objects, recursing through the entry API. literal_json converts a literal expression to JSON, and number_json keeps whole numbers as integers and sends other floats through serde_json::Number::from_f64, whose Option is turned into null by map_or.

solve_array_length makes an array field the right length for a comparison with its length, using the declared row for the field, and reduces the wanted comparison and the wanted truth to one operator through a match over tuples, flipping it when the literal is on the left. solve_object_get_comparison sets a key whose value does or does not equal a literal. compared_payload_path reads a payload path, optionally under a default call.

## The comparison solver
Lines: 902-961
solve_comparison first tries the array length and object lookup solvers. Otherwise it finds which side is a payload path and which a literal, normalizes the operator by the wanted truth and the order of the sides, and chooses a value: the literal for equality and non-strict bounds, one more or less for strict bounds, and an altered value for not-equal, using a match on a pair of the literal and the operator. The chosen value is written with set_payload_path.

## Tests and how the crate uses the file
Lines: 963-1081
The tests module builds a Declared with a helper and parses guards from JSON. Tests check that a required object field gets a row and not a string, that a required string gets a non-empty one, that an or settled by a constant true operand writes nothing, that a bare boolean gets a witness for both truths while a non-boolean does not, that const_truth does not treat a string or number as a constant, and that object/get conditions look up a boolean value only. The proof module declares this file as pub mod witness. The formula module and the obligations exec file call substitute_var, and the verify planner calls conform_payload.
