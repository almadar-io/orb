## What this file is for
Lines: 1-74

This file holds the validate/* operators: small predicates that answer a boolean about a value, plus validate/check, which runs a table of rules over an object. It is a child of the system module and takes its names from the parent with use super star.

Every operator is a unit struct implementing the StrictOperator trait. A trait is a contract of methods a type must supply; here apply receives evaluated argument references and the BindingContext and returns EvalResult. The require_arity macro, defined in the macros module, checks the argument count at the top of each one.

ValidateRequiredOp matches on the Value enum: null is invalid, empty strings, byte blocks and arrays are invalid, anything else is valid. A match over an enum must cover every variant, and the wildcard arm covers the rest. ValidateStringOp, ValidateNumberOp, ValidateBooleanOp, ValidateArrayOp and ValidateObjectOp each delegate to a TypePredicate value defined elsewhere, using its matches_value method.

## Semantic patterns from the operator table
Lines: 76-139

matches_semantic_pattern is a public function that answers whether a string matches the regex the installed operator table declares for validate/email, url, phone or uuid. It keeps a static cache, a OnceLock holding a Mutex around a HashMap from operator name to compiled Regex. OnceLock gives lazy one time initialisation of a static, and the mutex makes access safe from several threads. On a cache miss it looks up the operator metadata with lookup_operator, and if the table declares no pattern it returns an error rather than a fallback. It compiles the pattern with compile_shared_regex from the string module, then stores it. The chain of map_err, and_then and ok_or_else turns each failure into an OrbitalError.

semantic_string_value_valid maps a kind name such as email, url, image, phone or uuid to the right operator name with a match, and returns true for any other kind. ValidateEmailOp and ValidateUrlOp read the text and call the pattern function.

```mermaid
flowchart LR
A[ValidateEmailOp] --> B[matches_semantic_pattern]
C[semantic_string_value_valid] --> B
B --> D[operator table]
B --> E[regex cache]
```

## Length, pattern and value checks
Lines: 141-301

length_of counts characters of a string with chars().count, or elements of an array, and returns a kind error otherwise. ValidateMinLengthOp and ValidateMaxLengthOp compare it with a number obtained from the require_number macro. ValidatePatternOp compiles an arbitrary pattern and treats an invalid one as false with is_some_and.

ValidateUuidOp, ValidateDateOp, ValidateLengthOp, ValidateRangeOp, ValidateOneOfOp and ValidateEqualsOp follow. ValidateDateOp uses a let else to return false for a non-string, splits on a dash or slash, parses the parts with parse().ok() to get Option values, and checks ranges. validate/oneOf compares each element with the dereferenced value, and validate/equals calls deep_equals from util.

## Phone, credit card and noneOf
Lines: 303-386

ValidatePhoneOp uses the table pattern again. ValidateCreditCardOp keeps only digits with filter and filter_map, requires 13 to 19 of them, and runs the Luhn algorithm: walk the digits from the right with rev, double every second one, subtract 9 if above 9, and test the sum modulo ten. ValidateNoneOfOp is the mirror of oneOf.

## Rules by field and validate/check
Lines: 388-518

FieldRules is a type alias for a vector of rule name and argument list. rule_list reads a list of records with a rule name and optional args. It defines a closure, broken, that builds a TypeMismatch error, and collects the mapped iterator into Result of Vec so the first bad rule stops the loop. rules_by_field does the same one level up, for an object of field to rule list.

rule_holds decides one rule. It defines two closures, arg and number, which read a numeric position from the argument slice and report a missing argument by name. Value rules such as email or min pass on a null value, because required owns presence. The big match returns Some(bool) for a known rule and None for an unknown rule so unknown rules are skipped. The question mark operator propagates a type mismatch if the value has the wrong kind.

ValidateCheckOp requires an object, loops over fields and their rules, and pushes a message like field: rule validation failed for each broken rule. It returns an object with valid and errors, built in a ValueMap.

```mermaid
sequenceDiagram
participant C as ValidateCheckOp
participant R as rules_by_field
participant H as rule_holds
C->>R: parse the rules
R->>C: fields and rule lists
C->>H: each rule and value
H->>C: Some true or false or None
```

## Min and max, and crate use
Lines: 520-544

ValidateMaxOp and ValidateMinOp compare a number to a bound. The system module re-exports all the operator structs plus matches_semantic_pattern and semantic_string_value_valid, so other parts of the crate can use the same pattern definition as the operators. rule_list, rules_by_field and rule_holds are pub(super), visible to the system module only. The operator table elsewhere registers the structs.
