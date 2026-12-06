## What this file is for
Lines: 1-35

This file is a test module of the eval crate. Its header says it pins the kernel rulings of 18 October 2026: the declared arity of an operator is a bound, __proto__ is an ordinary key, validate/check takes rules by field, and str/template and str/truncate follow the kernel. It holds no production code; every item is a helper or a test function.

The imports pull in BindingContext, Evaluator, SExpression and Value, and serde's Deserialize derive for fixtures. The helper run parses a JSON string into an SExpression, builds a BindingContext, installs sealed outputs with a closure that always returns the same 32 bytes (a stand-in for the kernel's per dispatch randomness boundary), and evaluates with Evaluator::new. It maps the error to a String with map_err. ok unwraps with unwrap_or_else and a panic message that names the failing JSON, err expects the error, and num builds a Number. Small helpers like these keep each test to one line per assertion.

```mermaid
flowchart LR
A[run] --> B[ok]
A --> C[err]
B --> D[tests]
C --> D
```

## Arity and membership rulings
Lines: 37-121

The first tests state that a call with more arguments than declared is an arity error, checked for the modulo, math/mod, divide and math/map operators. A second test walks DISPATCHED_NAMES, the list of dispatched operators from the operators module, reads each operator's max_arity from the registry table, and calls it with one extra argument. Names that fail to refuse are collected into a Vec and asserted empty, and a count of at least 50 guards against the loop silently checking nothing. behavior operators are expected to fail at run time.

Other tests check that let refuses an extra body slot, that membership operators such as array/includes, array/indexOf, array/unique and validate/oneOf compare structurally and never across kinds, so the number 1 is not the string 1, and a control test proves the declared arity and a variadic operator still run. Control tests like this show that the failing case fails for the stated reason.

## The proto key rulings
Lines: 123-220

The next tests show that __proto__ is a normal key in every object operator that writes keys: set, merge, deepMerge, fromEntries and mapKeys. The assertions read the value back with object/get, keys and has. One test builds the key at run time with str/concat so a computed key behaves the same. Another asserts the merge family never answers null for object operands, and answers an error for a null operand. Control tests write look-alike keys such as proto and constructor. In Rust, objects are maps, so the prototype pollution worry that exists in a JavaScript host does not apply; these tests keep both runtimes aligned.

## Template, truncate and validate/check
Lines: 222-309

str/template substitutes double brace keys and leaves single braces and unknown keys alone. A test named for gap G-CROSS-451 shows that a placeholder inside a substituted value is not expanded a second time. str/truncate keeps len characters and then appends the suffix, so the suffix is extra. The two validate/check tests show min, max and range run as rules over fields, that rule arguments are evaluated, and that passing a predicate lambda as the rules is refused with a message containing rules by field. Let-bound values in a rule argument are read with at-variable syntax.

## Shared vectors and null operands
Lines: 311-435

Vector is a Deserialize struct for a fixture entry: an expression, an expected value, an error flag and a source. serde defaults let the fields be optional. same compares two serde_json values, with a relative tolerance for numbers and recursion for arrays and objects. shared runs every vector and returns a list of failure messages, using filter_map and a match with guards. include_str embeds the JSON fixture file at compile time, so the test contract is a file shared with the JavaScript evaluator.

The null operand test reads probes of operator, argument position and expression. For each, it nulls one argument, checks whether the kernel raises, and compares that with what the declared signature says through rejects_null. A known_lenient list is a ratchet: a site may only leave the list, never join it.

## Format, locale and trait rulings
Lines: 437-553

More tests check shared format vectors against the JavaScript evaluator, that an unsupported locale or currency answers null and not a fallback, that bad fraction digits answer null, and that format/number honours minimum and maximum fraction digits. The helper value parses JSON into a Value.

One test, tagged EXEC-EVAL-9, shows that a whole @trait reference string evaluates to itself inside an operator branch, while an unresolved @entity binding still gives null. The final test checks that operators known to answer null, array/first, last, find and nth, declare a nullable result through operator_signature and returns, with array/len as the control. The tests call crate internals such as operator_signature, which is defined elsewhere in the evaluator module.
