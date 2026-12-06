## What this file is for
Lines: 1-23
This file holds two things: the operator signature table the evaluator reads, and the run-time check of a value against a declared type. The module comment states the policy. The kernel raises a type mismatch where an operator reads an argument of the wrong kind. It runs no per-call check of arguments against the signature, because orb validate checks every declared signature statically and the kernel trusts validated types. Run-time checks exist only where a .lolo line declares them: the as operator, json/parse with a type, xml/parse with a type, and the entry checks of rule EXEC-EVAL-10. The only thing the dispatch reads from the installed operator table is the arity, one lookup per call.

The imports bring in a OnceLock from the base crate's sync module, RefCell, HashMap, mem::Discriminant, atomics, the get_operator function and OperatorKind, error types, the type model DeclaredShape and OirType, Signature, SExpression and Value.

## The signature table
Lines: 25-97
DiscriminantHasher implements the std Hasher trait for a u64. The comment explains why: the table is read on every operator call, and a keyed hash of a small integer was most of the cost of a lookup. Its write method folds bytes with wrapping multiply and add, and finish returns the state. SignatureTable is a type alias for a HashMap keyed by Discriminant of OperatorKind with Signature values and BuildHasherDefault of that hasher. A Discriminant is a small opaque value that identifies which variant of an enum a value is, without the variant's data.

SIGNATURES is a static OnceLock, a cell that can be written once and then read from anywhere, and LOAD_FAILED is an atomic flag. build_signatures walks the language registry's operators, skips those with side effects, skips names the evaluator does not dispatch and the composition stubs, and stores the signature under the discriminant of the operator kind. declared_signature returns an Option of a Signature with a static lifetime. If the table is not built yet, it checks that operator data is installed, loads it with the language loader if not, remembers a failed load so it is not retried, and builds the table with get_or_init. A table installed later is still honoured. operator_signature takes a name, resolves aliases through get_operator, and is the one source the validator reads.

```mermaid
flowchart LR
A[Operator name] --> B[get_operator]
B --> C[OperatorKind]
C --> D[declared_signature]
D --> E[Signature]
```

## Declared shapes
Lines: 99-185
The kernel_local macro, defined in the base crate, declares per-kernel static caches, held in RefCell. DECLARED maps the text of a shape to an Rc of its parsed DeclaredShape, and DECLARED_AT maps the address of the shared text to the shape, keeping the text alive so the address is never reused. The comment says a program's shape text is one allocation read on every call, and hashing it whole was the cost. Rc is a single-threaded reference-counted pointer, which fits because these caches are thread-local.

declared_shape takes an expression that must be a string of JSON text. It looks up by address first, then by content, and only then parses the text with DeclaredShape::read. Each lookup path stores the result in the address cache so the next call is cheap. Errors are wrapped as InvalidArgument. The test later in the file checks that a shape depends only on its text, whichever allocation holds it.

declared_text writes a type as it appears in a message, such as a list in square brackets, an optional with a question mark, or a union joined with bars. It matches over the OirType enum, with a final arm that falls back to the serde kind name.

## Matching a value against a type
Lines: 187-266
declared_alias follows a chain of by-name references through the shape's table of named types, with a loop bounded by the table's size, which turns a cycle of aliases into None. json_total recognizes a recursive union that admits every JSON value: string, number, boolean, a list of itself and a map of itself, and reports whether each may hold nulls. It uses a closure, itself, and std::ptr::eq to test that a name resolves to the very same union. json_fits then checks a value against such a union directly, rejecting nulls where not admitted, lambdas and sealed values, and handling every Value variant in a match. Matching on every variant of Value means a new variant forces a decision here.

## The misfit search
Lines: 268-439
Misfit holds the path inside the value, the kind found there as a static string, and the expected type text. first_misfit is the core. It returns an Option of Misfit, with None meaning the value fits. Null passes only an optional type. A sealed type checks that the value is sealed as that name. A reference accepts a string id. A named type is checked as its definition, with the JSON-total shortcut. Then a match over the type handles each case: arrays check every item and add an index to the path, tuples check the length and zip with the slots, maps check each value, structs check required fields, the declared fields, and any extra keys against an additional type, numbers, integers, sized integers, booleans, dates and instants through the system module's parse_iso, bytes as bytes or base64 text, and enums as members of a literal union. The final wildcard arm requires a string.

The path is built only when there is a misfit, through a closure that prefixes a path using format_args, so a value that fits allocates nothing, as the comment says. find_map over an iterator returns the first item that yields a Some. The match is recursive, which is how a nested path like the first row's content comes out.

```mermaid
flowchart LR
A[first_misfit] --> B[declared_alias]
A --> C[json_fits]
A --> D[Array and Struct arms]
D --> A
A --> E[Misfit]
```

## Public wrappers, tests and use
Lines: 441-781
misfit_of_declared returns the path and actual kind. value_of_declared turns a misfit into an EvalError::TypeMismatch with the expected text and actual kind. misfit_of_shape and misfit_detail_of_shape take a DeclaredShape, and refuse an unknown shape version other than 1.

The tests exercise the strict record contract through the JsonParseOp operator: null and absence rules, an extra catch-all field, a malformed quoted enum, an unknown descriptor version that cannot fall back to a bare type, and the text-keyed shape cache. Other tests build a JSON-total union and check that nested JSON data fits while a lambda is reported at its path, that null items need a nullable item type, that a misfit names the type declared at its own path, that an optional field may be absent but null needs an optional type, that an alias cycle resolves to nothing, and that declared bytes require canonical base64 and that integer, number and bytes kinds admit exactly their runtime kinds.

The wrappers are used by the as operator and the json and xml parse operators, which are defined in sibling files, and operator_signature is exported from the operators module for the validator.
