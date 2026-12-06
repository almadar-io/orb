## What this file is for
Lines: 1-15

This file is the expression part of the OIR pretty printer. Like its siblings it adds methods to PrettyPrinter, defined in the parent pretty module, through an impl block and a glob import. It prints OirExpr values, which are the guards and values inside transitions, plus the bindings and operators they contain.

write_exprs is a small helper that takes a slice of expressions, a borrowed view of a sequence, and writes them separated by a comma and a space. It uses enumerate to get the index and skips the separator before the first item. The methods are pub(super), so only the pretty module sees them.

## The write_expr match
Lines: 16-72

write_expr matches on OirExpr, an enum, with one arm per kind of expression. Null, Bool, Number and String print as literals. Array prints items through write_exprs inside square brackets. Object loops over key and value pairs and prints each as key colon value inside braces. A Binding delegates to write_binding.

BinaryOp prints in parentheses with the operator between its two operands, so precedence is always explicit in the output. UnaryOp prints its operator then its operand. Conditional prints an if, then, else form. Call prints the function name and its arguments. Lambda prints parameters joined by commas and a fat arrow. The recursion is natural because OirExpr is a recursive enum, and boxed children are reached through references.

```mermaid
flowchart LR
A[write_expr] --> B[write_exprs]
A --> C[write_binding]
A --> D[format_binary_op]
A --> E[write_effect]
B --> A
```

## Collection forms and effects
Lines: 73-114

Map, Filter and Reduce print as function-like calls with a source, a variable name and a fat arrow body. Reduce adds the accumulator name and an initial value after the body. The last arm, Effect, hands off to write_effect, which is defined in the effect writer file. That is where an expression becomes a side effect, and where the two writers call each other.

```mermaid
sequenceDiagram
write_expr->>write_effect: Effect variant
write_effect->>write_expr: argument expressions
```

## Bindings and operators
Lines: 116-160

write_binding prints a reference such as the current entity or a payload field. It first handles the Trait root separately, because its name sits in the second segment: at-trait, dot, name, and an optional slot. It then returns early with the return keyword.

For the other roots, a match on OirBindingRoot gives a text for each: at-entity, at-payload, at-state, at-config, at-user and so on. Local carries its own name and prints it bare. The Trait arm here is marked unreachable, a macro that panics if reached, which documents that the earlier branch already handled it. If the path is empty the root prints alone, otherwise the path segments are joined with dots.

format_binary_op and format_unary_op ask the operator for its symbol. The operator types are defined elsewhere. The first returns a static string slice, the second an owned String.

How the crate uses it: pretty_print_expr and the declaration writer call write_expr, and the tests file checks its output for lists, calls and bindings.
