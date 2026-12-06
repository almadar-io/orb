## What this file is for
Lines: 1-23

This file parses row action routes. A route is either a literal path, or a quoted single-row lambda. The lambda IR is an array of the word fn, a bare parameter name and a body, and the quoted form wraps it as the word quote and a JSON string. The header says one parser serves both the compiler's check and the kernel's evaluation, so the two agree. It sits in the schema module of orbital-core and imports the quote helpers and SExpression.

RowLambda holds a param name and a body expression. RowRoute is an enum with two variants: Literal holding a String and Lambda holding a RowLambda. Both derive Debug, Clone and PartialEq.

```mermaid
flowchart LR
A[parse_row_route] --> B[parse_route_literal]
A --> C[parse_quoted_row_lambda]
C --> D[parse_row_lambda]
C --> E[quote_body_of]
```

## The error type
Lines: 25-43

RowRouteError is an enum with the thiserror::Error derive. Each variant carries an error attribute with the message, and thiserror generates the Display and Error impls from it. Some variants hold data used in the message: Arity has a found count and uses a named field in the format, while the tuple variants NotAPath and Template use a zero-index placeholder. The messages explain what a valid route is, so an author sees a fix, not only a failure.

## Parsing functions
Lines: 45-89

parse_route_literal returns a Result of a string slice borrowed from the input, with a lifetime elided from the argument. It checks that there is no curly brace, using contains with an array of characters as the pattern, and that the route starts with a slash. A templated route must be a quoted row lambda.

parse_row_lambda uses let else to require an array, checks that the first part is the word fn through as_str and Option comparison, checks exactly three parts, and matches the second part: a non-empty name with no at sign. The match arm has a guard. parse_quoted_row_lambda uses ok_or to turn an Option into an error, decodes the quote body, and calls parse_row_lambda. parse_row_route picks by variant: a string is a literal, anything else is a quoted lambda, and map wraps each success in the matching RowRoute variant.

## Tests and how the crate uses it
Lines: 91-130

The tests use a small helper that parses JSON text into an SExpression. They check that literal paths pass and templates fail with several spacings, that the lambda parser names each failure, and that route parsing accepts a literal and a quoted lambda and rejects a body that is not JSON, a bare lambda, and a wrong arity.

How the crate uses it: the compiler checks navigatesTo values with parse_row_route, and the kernel evaluates the same parsed form, so one parser defines what a legal route is.
