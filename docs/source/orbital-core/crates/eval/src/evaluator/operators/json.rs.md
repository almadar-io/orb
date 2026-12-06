## What this file is for
Lines: 1-37
This file holds the JSON operators: json/parse, json/stringify, json/valid, json/nodes, plus value/key, value/depth and tree/index, which walk nested values. The header describes json/parse: it takes a string and a shape, returns null for invalid JSON or a value that is not of the shape, and treats a non string input as a type mismatch. It has no reviver, so there are no side effects. The file sits in the operators module of the eval crate.

parse_json is a generic function with a bound T: serde::de::DeserializeOwned, meaning T must be buildable from data it does not borrow. It delegates to a deep parser in orbital_core_base so replies nested deeper than serde's default 128 level limit still parse, up to the kernel's own bound.

json_to_value converts a serde_json value into the kernel's Value with a match over each JSON variant. Numbers become Int when they fit an i64 and Number otherwise, using map_or_else with two closures-or-functions, and arrays and objects convert recursively by mapping and collecting.

## The parse operator and shape checks
Lines: 38-142
JsonParseOp implements Operator, the trait for operators that receive unevaluated expressions, since the second operand is a shape literal and not a value. Its evaluation method returns OperatorEvaluation::Site and apply_values is the entry point when the arguments are already values. In that case written_shape recovers the shape text only if the call site says that operand was a string literal, and otherwise produces SExpression::Null, which no shape reader accepts.

parse_as reads the text, validates the shape operand, parses with a let else that returns Null for invalid JSON, then calls typed_decode. typed_decode, shared by other parse operators, finds the run time shape and asks misfit_of_shape in the arg_types sibling whether the value fits. A misfit is logged at debug level with the tracing macro and answers Null, so a bad value can be handled by a guard.

shape_operand accepts only a string literal and returns a reference to a shared string, which is why the return type is a Result of a reference with an elided lifetime. run_time_shape resolves a shape: it refuses sealed type names, reads a declared shape recorded as JSON when the text starts with a brace, and otherwise parses a built in type name with parse_compat_type, mapping Int and Float to the OIR types. The result is an Option of a tuple of name and an Rc of DeclaredShape, so a type the evaluator does not know yields None and no check.

```mermaid
flowchart LR
A[parse as] --> B[shape operand]
A --> C[typed decode]
C --> D[run time shape]
```

## Validity, nodes, key and depth
Lines: 143-228
JsonValidOp parses into serde::de::IgnoredAny, a type that discards the data, so validity depends only on syntax and not on number or Unicode conversion. JsonNodesOp is an owning operator that walks a value with an explicit stack: it pops a value, pushes the children in reverse so they pop in order, and appends the value to the output, giving pre-order. An explicit stack replaces recursion, so deep values cannot overflow the call stack.

ValueKeyOp calls structural_key from the base crate and maps its error string into an InvalidArgument error with map_err. ValueDepthOp is another iterative walk holding tuples of a reference and a depth, and it includes the Sealed variant by reading its fields.

## The tree index operator
Lines: 229-397
TreeIndexOp finds every call form in a value whose head is in a list. It validates heads as strings, keeps the found results as a vector of pairs, which preserves the order of heads, and parses optional options named prefixes and objects with nested matches on Option patterns. Closures named invalid, option_error and hit capture nothing mutable and build errors or result objects. The walk is a pre-order loop with an explicit stack of node and path pairs. Array nodes check the first element against the heads, object nodes check for listed keys, and strings check prefixes. Paths are built as text like a bracket index or a dotted key. The result is an object mapping each head to a list of path, node and at entries.

```mermaid
stateDiagram-v2
[*] --> Pop
Pop --> Match : node
Match --> Push : children reversed
Push --> Pop
Pop --> [*] : stack empty
```

## Stringify, tests and how the crate uses the file
Lines: 398-471
JsonStringifyOp reads optional pretty and sorted flags with a closure named flag, which returns Result of bool and refuses non boolean options. Unsorted output goes straight through value_json_string. Sorted output converts to serde JSON, canonicalises it with a helper in crate::util, and prints it either plain or pretty. A pub(crate) use re-exports value_to_json for other modules in the crate, with allow unused_imports.

The tests build text nested 261 levels deep to show it parses past serde's default limit, and one deeper than the kernel bound to show it answers null.

Other modules reuse written_shape, typed_decode, shape_operand and run_time_shape, which are pub(super). The cast operator, for example, calls shape_operand and run_time_shape. The registry in the parent module maps json names to these structs.
