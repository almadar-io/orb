## What this file is for
Lines: 1-48
This file is the S-expression type system for guards, effects and computed values. The header says an S-expression is a JSON array whose first element is an operator string, and shows two examples. It lives in the types folder of the TypeScript shell's core package. It imports zod, a setOwn helper from the own-key module and JSON types.

SExprObject is an interface with an index signature of string keys to SExpr. SExprAtom is a union of string, number, boolean, null and SExprObject. SExpr is a union of an atom and an array of SExpr, so the type is recursive. A recursive type alias lets the compiler describe nested trees of any depth. Expression is an alias of SExpr, and the comment says the legacy string format is no longer supported.

## Schemas and type guards
Lines: 50-185
SExprDataSchema, SExprAtomSchema and SExprSchema are recursive zod schemas, each wrapped in z.lazy where they refer to each other. The comments explain the difference: data positions accept any array, including empty or non-operator-headed literal lists, while a call position is an array with at least one element whose first element is a string, enforced by min and refine. ExpressionSchema and SExprListSchema are named aliases, the latter so declaration emit does not expand it at every use.

isSExpr is a type predicate checking for a non-empty array with a string head, a purely structural check. isSExprAtom, isBinding and isSExprCall follow. isBinding tests that a string starts with an at sign.

## Binding parsing
Lines: 187-289
ParsedBinding is an interface with a type of core or entity, a root, a path array and the original string. CORE_BINDINGS is a constant tuple of eleven names, and CoreBinding is derived from it. parseBinding strips the at sign, splits on dots, and calls the binding core when the root is in the tuple. The cast to readonly string array lets includes accept any string. isValidBinding requires state and now to have no path, and requires an entity-name binding to have at least one path segment.

```mermaid
flowchart LR
A[Binding string] --> B[parseBinding]
B --> C[core binding]
B --> D[entity binding]
C --> E[isValidBinding]
D --> E
```

## Utilities, payloads and static falsity
Lines: 291-520
getOperator, getArgs and sexpr read and build calls. SExprPath is a readonly array of numbers and strings. EvalStep records a traced step with a kind of enter, exit, iter or skip, the path and an optional value or error. formatSExpr prints an expression in lolo surface form: calls in parentheses, bindings bare, strings quoted and object keys sorted. It checks for quote and quasiquote forms first. walkSExpr is a recursive visitor with default parameters, and collectBindings uses it to gather every binding string.

EvalContext is a recursive interface of allowed value types. EventPayloadValue is an alias of JsonValue, and EventPayload is an interface of string keys to those values. isEventPayloadValue is a recursive type predicate, with EventPayloadValueSchema and EventPayloadSchema as zod twins. LogMetaValue is a recursive union that also allows Date and Error, and LogMeta is its object form.

isStaticallyFalse decides whether an expression provably evaluates falsy. It is the twin of a Rust function, so one table serves both paths. It is conservative: anything undecidable returns false. An optional resolve function turns a binding into a known literal. Inner arrow functions known and isLiteral keep the main body short. A switch over the operator handles and, or, not, equality and inequality, and the function recurses into arguments.

## Quote and quasiquote
Lines: 522-701
QUOTE_HEAD names the special form that holds an expression as data. canonicalQuoteValue sorts object keys recursively using setOwn, which assigns an own property safely. encodeQuoteBody writes canonical JSON and replaces every at sign with the escape u0040, so no binding interpolation can reach inside, and the Rust function encode_quote_body produces the same bytes. decodeQuoteBody parses it back. quoteExpr, decodeQuotedValue and quoteBodyOf build and read the call. decodeQuotedValue has two overload signatures and one implementation, so the return type follows the argument type.

Quasiquote adds a template with live holes. extractHoles walks a template, rejects nested quasiquotes and unquotes inside unquotes, and replaces each unquote with a numbered marker. quasiquoteExpr builds the call with the body and holes. quasiquoteOf reads one back. countMarkers and fillMarkers count and fill markers, toProgramData accepts only JSON scalars, arrays and plain objects and throws otherwise, and instantiateQuasiquote checks that the hole count equals the value count before filling. formatTemplate prints a template.

```mermaid
sequenceDiagram
Author->>quasiquoteExpr: template
quasiquoteExpr->>extractHoles: template
extractHoles-->>quasiquoteExpr: marked body and holes
Runtime->>instantiateQuasiquote: body and values
instantiateQuasiquote-->>Runtime: filled expression
```

## How the crate uses it
Lines: 701-701
The bindings, bus, entity and effect modules import SExpr, its schemas and the payload types from here. The Rust schema twins and the own-key helper are defined elsewhere.
