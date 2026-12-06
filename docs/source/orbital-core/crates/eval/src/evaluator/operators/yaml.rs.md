## What this file is for
Lines: 1-16

This file implements yaml/parse. The header says: YAML 1.2 text with the core schema goes to a Value, and then the same typed decode that json/parse uses checks it against a Shape; a value that does not fit is null. Exactly one document is read, aliases become copies, and anything a JSON value cannot hold gives null. The 1.1 spellings such as yes and on stay plain strings. A non-string input is a type mismatch.

The file imports from the saphyr and saphyr_parser crates, plus Cow from the standard library. Cow, clone on write, holds either a borrowed or an owned value behind one type.

## Core schema scalars
Lines: 18-86

The helper functions follow the YAML 1.2 core schema. is_decimal checks for ASCII digits. core_integer handles the 0o octal and 0x hexadecimal prefixes with strip_prefix, from_str_radix, and a bool then method that turns a condition into an Option, then flatten, and also signed decimals. core_float matches the infinity and not a number spellings, then splits mantissa and exponent with split_once, and validates each part. core_null and core_bool match literal spellings. whole_or_number uses int_or_number from the util module so whole floats become Int.

Many of these functions return Option, which makes failure a value the caller must handle, and use then and flatten to avoid nested if statements.

## Resolving plain scalars and nodes
Lines: 88-150

resolve_plain applies the core schema to a plain scalar, or the core tag written on it such as str, null, bool, int or float. It matches on the optional tag and returns None for a scalar the tag does not fit or a number that is not finite, using a closure called finite. Without a tag it tries null, bool, integer, float and finally a string, in that order.

core_tag reads a tag whose type uses a lifetime a and a Cow, and returns an error unit type for a tag outside the core schema. to_value converts a parsed Yaml node into a Value. It matches on the Yaml enum: a representation, a sequence, a mapping or anything else. Quoted styles are always strings. A sequence maps to_value over its items and collects into Option of Vec, so one failure makes the whole result None. A mapping requires string keys, using let else, and builds an object.

```mermaid
flowchart LR
A[to_value] --> B[core_tag]
A --> C[resolve_plain]
C --> D[core_integer]
C --> E[core_float]
```

## Parsing and the operator
Lines: 152-188

parse_yaml creates a YamlLoader, turns off early parsing, loads the text through a Parser and requires exactly one document. YamlParseOp implements Operator. evaluate needs at least two arguments, evaluates the first and passes the second, the shape, unevaluated. The evaluation method returns OperatorEvaluation::Site, and apply_values is the version for call sites with evaluated values, using written_shape from the json module.

parse_as reads the text, checks the shape operand with shape_operand from the json module, returns null when the text is not one valid document, and otherwise calls typed_decode from the json module, which is defined elsewhere. Sharing it keeps YAML and JSON typing in one place.

```mermaid
sequenceDiagram
participant O as YamlParseOp
participant P as parse_yaml
participant J as typed_decode
O->>P: text
P->>O: Value or None
O->>J: parsed value and shape
J->>O: typed Value or null
```

## How the crate uses it
Lines: 188-188

The operator table, defined elsewhere, registers YamlParseOp as yaml/parse. The json module owns the shape helpers this file calls.
