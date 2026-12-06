## What this file is for
Lines: 1-16

This is the unit test file for the OIR pretty printer. It is included by the pretty module under the test configuration and starts with a glob import of the parent, so tests can reach PrettyPrinter, pretty_print and pretty_print_expr, plus the OIR types the parent already imports. It adds OirEvent and OirModule explicitly.

Each function marked with the test attribute is run by cargo test. Tests use assert_eq and assert for checks, and the assertion macros print both sides when they fail. The first test checks that format_type prints a Row type as the bare entity name and a Reference type with an arrow, so an array of rows becomes a bracketed entity name and an array of references keeps the arrow.

```mermaid
flowchart LR
A[tests] --> B[format_type]
A --> C[pretty_print]
A --> D[pretty_print_expr]
```

## Module and expression output
Lines: 17-62

test_pretty_print_module builds an OirModule with the constructor new, sets its description, and adds an entity with a required and an optional field. It adds a trait with two states, an event and a transition, then calls pretty_print and checks that the text contains the module header, the entity line and the trait line. The builder style constructors show how the IR types are made in code: new, initial, optional.

test_pretty_print_expr builds an and of an equality and a greater-than from helper constructors on OirExpr, and checks that the output contains the entity binding, the operator and the quoted string.

## Separators and credentials
Lines: 63-95

One test checks that list items and call arguments are separated by a comma, with an empty list printing as empty brackets as a control. Another builds an object request for credential-connect, wraps it in an effect expression, prints it, and checks the prefix and the field. The message argument inside assert uses inline format capture, curly braces around printed, to show the output on failure.

```mermaid
sequenceDiagram
test->>pretty_print_expr: OirExpr
pretty_print_expr->>test: text
```

How the crate uses it: nothing outside tests runs this file. It guards the declaration, expression and effect writers listed in the sibling files.
