## What this file is for
Lines: 1-43

This is the main unit test file of the evaluator module. It has no production code: it is a long list of small test functions that each evaluate one S-expression written as JSON and compare the answer with an expected Value. The file begins with use super star, so it sees everything the evaluator module sees, plus from_json_str and from_json_value to parse JSON text into the SExpression and Value types, and ValueMap.

The helpers at the top set up the pattern used everywhere. eval parses a JSON string, builds an Evaluator and a fresh BindingContext, evaluates, and unwraps. eval_err does the same but unwraps the error and returns its text, so a test can check a message. eval_with_ctx evaluates against a caller supplied context. sealed_ctx and fixed_seed_ctx install a SealedOutputs value on the context. The closure passed to SealedOutputs::new models the kernel's sealed boundary: each call draws a seed, either a fresh one from an atomic counter hashed with sha256, or a fixed byte repeated 32 times so a random draw is replayable. The atomic counter is captured by the closure with the move keyword, which gives the closure ownership of it.

```mermaid
flowchart LR
A[eval] --> D[Evaluator]
B[eval_err] --> D
C[eval_with_ctx] --> D
D --> E[Value or error text]
```

## Payload bindings, random and arithmetic
Lines: 44-167

The first test shows that a payload key such as a hyphenated header name can be reached with an at payload binding path, in a guard and as an operator argument. It builds the context with BindingContextBuilder, a builder that collects optional parts and then calls build. The random integer tests check that a maximum below the minimum answers null and does not panic, and that a valid range draws inside it.

The arithmetic tests check plus, minus, times, divide and modulo, and that a call below the declared arity gives an Arity mismatch error. Two data array tests pin the rule that an array whose head is not a registered operator is data, evaluated element by element, and one whose head is registered is a call. This is the same call versus literal split that the lowering and literal_type files make elsewhere in the crate.

## Comparison, logic and control flow
Lines: 169-314

Equality is structural: different kinds are unequal, never coerced and never an error. Tests cover list equality with the empty list, inequality, and the four ordering operators. For and and or the tests show that operands must be booleans, that they must share one type, that short circuit evaluation skips an unknown operator in the unused position, and that not refuses a number with an exact error text. The if test shows that if needs an else, so a one-branch form is when.

## Arrays and strings
Lines: 316-522

The array tests cover count, first and last, nth, includes, and error messages for the wrong kind. The string tests cover concat, upper, lower and the conformance pins for the removed bare concat alias. The as operator is tested for the CallKey target, integer widths such as u8 and i8, which answer null outside their range, and the int and float targets. A long test about empty strings checks they are a present value, not null, and another shows the semantic validators for url, email, phone and uuid read one pattern table, using the system module's semantic_string_value_valid.

## json/parse and shapes
Lines: 524-837

These tests pin json/parse. Invalid text answers null and a non-string input is a type error. The helpers parse_as and row_shape build a shape as a JSON description of a struct with fields and types, and tests check that a value of the shape is returned, a value that does not fit answers null, and as with a declared shape narrows exactly like the old text round trip. Another group uses program aliases: parse_in_program builds a map of alias names to PayloadField lists, and parse_as_resolved uses DeclaredShape::of_alias to record the shape as the resolver would, then evaluates. The tests check required fields, nested and recursive aliases, a closed set of allowed strings, and that an undeclared alias name stays unchecked.

## Ascribed lists and json/stringify
Lines: 839-1001

map_len_of_ascribed_list builds a let binding with a declared shape string for a list of a union type and checks that the kernel does not validate the value against it, so the validator is the only place a misfit is found. The json/stringify tests cover sorted and pretty options, the compact default, a refusal of a non boolean option, and a round trip with json/parse. Short tests for trim, split, join and math min, max, clamp and abs follow.

## Math, do, when, let and bindings
Lines: 1003-1159

The tests cover floor, ceil and round, including the decimals argument, do, when and let with nested bindings. The binding tests build payloads from ValueMap values and check guards like the ones used by the orbital pattern for a form, such as email and name not empty and a numeric range for connection slots. Every guard is checked in both the pass and the fail case, which is a common shape in this file.

## The Evaluator API, lambdas and reduce
Lines: 1161-1270

The API tests call evaluate_guard and evaluate_guards on an Evaluator, which turn an S-expression into a plain bool, and check that all guards in a list must hold. A cache test builds Evaluator::with_cache and reads cache_stats. Lambda tests check that fn evaluates to a lambda value and keeps its parameter list in the params field.

The reduce tests sum, multiply and concatenate, check that an empty array returns the initial value, and pin that the old raw body reducer is retired: the callback must be a real function, and the error says expected function. A callback that is a value and not a function is a type error, which is Rust's closure idea applied to a language value: a callable is a distinct kind.

## Objects, time and the array essentials
Lines: 1272-1543

Object tests cover keys, values, get with a dotted path, a missing key giving null, and keys of null being a type error. Two time tests check that time/now returns an ISO text between 2020 and 2100. The array tests cover slice, concat, append, sort, unique, indexOf, every, some and sum, where array/slice refuses negative indexes. Two tests pin array/cosine and array/nearest so they match the TypeScript twin: length mismatch, empty vectors and zero magnitude answer null, and a non numeric element is an error. nearest returns an object with index, score and margin, where margin is the gap to the runner up.

## Strings, objects and time operators
Lines: 1545-1815

The string tests cover len in characters, includes, startsWith, endsWith, replace, replaceAll and template. Object tests cover entries, set, has and merge. Math tests cover pow and sqrt. The time tests cover today, add, subtract, diff, epoch-ms, isBefore and isAfter, and time/format. One comment, C-TIME-FORMAT-TOKEN-ARG-DROPPED, records a bug where the two argument format form used to drop the token string, and the tests pin tokens such as ddd, MMM and the longest first rule. Another test, from gap G-CROSS-828, checks that a local zone argument shifts by the host offset at that instant, using local_offset_minutes and chrono to compute the expected text, and that a bare date never shifts and an unknown zone name is refused.

```mermaid
flowchart LR
A[time format] --> B[UTC default]
A --> C[local zone]
A --> D[other zone refused]
```

## Validation tests
Lines: 1817-1968

Each validate operator has a test for the passing and the failing value: required, string, number, boolean, array, object, email, url, minLength, maxLength and pattern. One test states that the checking operators raise a type mismatch for a wrong kind while the type predicates stay total and answer false. It also walks validate/check through its rule records, required and min rules, a null value skipping value rules, and a null rule set being refused with a message about rules by field. A final test checks that format and time operators accept only strings as text operands, and that adding a fractional amount of a calendar unit is refused with whole amount in the message.

## Array, string, object and math extras
Lines: 1970-2323

This block follows the phase comments in the source. Array tests cover prepend, insert, remove, reverse, flatten, zip including unequal lengths, findIndex, avg, groupBy, take, drop and range. String tests cover slice, padStart, padEnd, capitalize and truncate. Object tests cover fromEntries, deepMerge, pick, omit, mapValues and filter, using lambdas with the key and value parameters. Math tests cover sign, lerp and map.

## Time parts and more validation
Lines: 2325-2483

Time part operators, year, month, day, weekday, hour, minute and second, are checked against known dates, with the weekday as a number from zero for Sunday. isBetween and isSame are checked. The validation tests for uuid, date, length, range, oneOf and equals each check a passing and a failing value. These are the operators defined in the system time and validation files.

## Shuffle, case and defaults
Lines: 2485-2643

shuffle returns the same number of items, and reject, partition, takeLast and dropLast are checked. Case operators are tested with trimStart, trimEnd, repeat, reverse, titleCase, camelCase, kebabCase and snakeCase, and a gap G-CROSS-452 test keeps an all caps word whole. The default operator answers its fallback only for null and evaluates the fallback only then, which a failing unknown operator in the unused position proves.

## Randomness and sealed draws
Lines: 2645-2783

Further object tests cover mapKeys, equals, clone and deepClone. The random tests, tagged G-ORBITAL-CORE-120, show the design: a draw takes a seed from the sealed output boundary of the context, not the clock. 200 draws in one millisecond must be mostly distinct, draws a few milliseconds apart must differ, shuffles must vary, a context with no sealed boundary must fail with a message about the sealed output boundary, and the same fixed seed must give the same values while a different seed gives different ones. BTreeSet is used to count distinct values.

```mermaid
sequenceDiagram
participant T as Test
participant E as Evaluator
participant S as SealedOutputs
T->>E: math random
E->>S: request seed
S->>E: 32 byte seed
E->>T: Number
```

## Time extras, phone, credit card and validate/check
Lines: 2785-2874

isPast and isFuture compare with the clock, duration formats 3661000 ms as 1h 1m 1s, and the phone and credit card operators are checked with a known test card and a number that fails the Luhn check. noneOf mirrors oneOf. validate/check is run with a passing and a failing rule set, and a lambda in place of rules is refused.

## Raw callbacks and the index parameter
Lines: 2876-3097

The comment says the compiler lowers a raw body to a lambda over the names the evaluator binds. The tests, tagged EXEC-EVAL-9b, show a lambda sees only the parameters it declares: an undeclared index is unbound and gives null, and naming a second parameter binds the index. Raw bodies are refused. groupBy accepts a field name as well as a key function, and refuses an item without the key.

raw_callback_params and callback_index_position, which come from the operators module, give the names each operator binds, such as item and index for map and filter, acc and item for reduce, and key and value for object/filter. The tests assert those tables agree with what evaluation really binds, that retired aliases such as map and fold have none, and that operators without a raw body form, such as findIndex and groupBy, have none.

## Max, min and collation
Lines: 3099-3202

The array max and min tests state the one contract: same typed numbers, an optional field name, null when nothing counts, and an error for mixed types. The names helper turns a list of rows into their name strings. str/collate tests check the CLDR root order: case insensitive first, accents beside their letter, lower case before upper case at the third level. str/collate-key produces a key that makes array/sort collate; sorting by the plain name gives code point order as the control.

## Folding a tree by its declared type
Lines: 3204-3345

The tree/fold tests need a type description. by_name and tag build the JSON for a by-name reference and a one value string tag. predicate_definition writes a tagged union RowPredicate with Compare, All, Any and Not variants. fold_with puts a value into the payload, builds a tree/fold expression with the step, the shape name and the definition text, and evaluates it.

The first test translates a nested predicate into text bottom-up. The next tests check that child results mirror the field, list and map positions of the declared type, that a single child stays single while a list child stays a list, and that a leaf calls the step once with an empty child record.

## Non recursive types, variants and the map variant
Lines: 3347-3600

A control test shows that a type whose fields only look like the type name folds once. Another shows the positions come from the selected variant and never from the shape of the value: a Not node holding a list gives a type error that names the shape, an untagged value answers null, a null value folds to null, and a call without the baked definition fails with was not written into the call.

The IrExpr tests use a union that includes a Map variant. They show that an object leaf is read through the map variant, an empty map has no children, an object holding lists works, a mixed list holding an object works, and nested maps fold bottom-up with both the node and the child results in scope. A closed shape still claims an object before the map variant, and a key that no closed shape declares falls to the map variant, while a kind that no variant declares is an error.

## Row matching
Lines: 3601-3698

The last tree/fold test shows that two possible map variants, or a shape no variant claims, answer null and not a guess. row_matches builds a payload with a predicate and a row and evaluates the row/matches operator. The tests check a compare predicate, a not predicate, a null predicate giving null, and a value that is not a RowPredicate being an error. A control test compares the operator with compile_predicate from the orbital_core runtime row_query module on the same inputs, so two paths to the same predicate agree. The use statement inside the test function imports the runtime types only where needed.

## The tree/index operator
Lines: 3700-3915

tree/index takes a quoted JSON value, a list of head names and an optional options record. The tests show that it groups every call with a listed head by head, giving each hit a path string such as one with brackets and dots, the node, and an at number that is its position in the walk. A root key has no leading dot. Unlisted heads give an empty list for the listed names and no heads give an empty result.

The prefixes option collects string leaves that start with a prefix, grouped in the order the prefixes are listed, where the first listed prefix wins on overlap. The objects option collects objects that carry a given key. Both share one walk with the heads, and empty options equal no options. Bad option shapes are refused with messages that name options or options.objects.

```mermaid
flowchart LR
A[quoted value] --> B[one walk]
C[heads] --> B
D[prefixes] --> B
E[objects] --> B
B --> F[hits by name]
```

## value/depth and value/key
Lines: 3917-3992

value_key and value_depth are helpers that wrap a quoted JSON text in a call. Depth is zero for scalars, and each container level adds one, with an empty container counting as one and the deepest branch winning. value/key gives a canonical text key: equal values give equal keys, 22 deliberately tricky distinct values give pairwise different keys, object key order never matters at any depth, list order does, lists and objects differ, and an int and the equal float share a key. A lambda has no key and a wrong argument count is refused.

## The dispatch table check
Lines: 3994-4051

This test compares three sets. DISPATCHED_NAMES, from the operators module, must all be in the registry's operator table; every dispatched name must be reachable by get_operator; and every pure table operator, one with no side effects, no host and not a substrate operator, must have a dispatch arm. The three vectors are sorted with sort_unstable so the failure message is stable. The idea shown is a set equality check between a hand written list and data loaded from the language packages. A small filter and map test follows.

## ISO time tests
Lines: 4053-4211

A group of tests named time_iso pins the rule that points in time are ISO-8601 text. A number is not a point in time, so every time operator given a number is a type mismatch, as is a datetime without a zone. time/parse answers a date, a normalised instant, an offset converted to UTC, or null. Calendar parts are read in UTC, and the time of day parts and isPast, isFuture and relative refuse a bare date. Add and subtract keep the shape and clamp the day, diff gives milliseconds or whole units, startOf and endOf keep the shape, and comparisons and formatting follow. Duration stays a number of milliseconds.

## Tracing tests
Lines: 4213-4252

traced_paths calls evaluate_traced from the trace file, collects Exit and Enter steps, and formats paths with the Debug trait. The tests show that identical subtrees at different paths keep separate trace entries, so a map from node address to path does not mix them up, with 11 entries in an expression of 11 nodes. A lambda body shared by two calls is traced under each call's own path, which checks the adopt function in trace.rs.

## Typed instants and integer arithmetic
Lines: 4254-4354

The as operator validates the instant, datetime and date forms exactly. The integer tests use int_ctx, a helper that builds a context from local values with a builder. They pin the integer rules: plus, minus, times and modulo of two ints stay ints, an int mixed with a number is a number, an overflow is an error with the text int overflow and never a wrap, and division is always a number. An int beyond 2 to the 53 mixed with a number is promoted. Floor, ceil and round answer ints where the value is exactly representable. Min, max, sum and len over ints stay ints. deep_equals from the util file is checked for ints, numbers and bytes, and JSON parsing gives ints for whole numbers and numbers for decimals.

## Sorting and grouping, and how the crate uses this file
Lines: 4356-4402

The last tests, tagged G-ORBITAL-SHELL-TYPESCRIPT-108, state what the kernel operators must do before the web host's own sorting and grouping code can go: groupBy keeps first seen group order, and sort by a key puts rows missing the key last in both ascending and descending order, including an explicit null.

This file is compiled only for tests as a child module of the evaluator, so the rest of the crate never calls it. It exercises the Evaluator type, the operators, the trace module and the context builder, which are defined elsewhere in the crate.
