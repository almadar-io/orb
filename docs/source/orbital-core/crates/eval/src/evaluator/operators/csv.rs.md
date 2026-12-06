## What this file is for
Lines: 1-15
This file provides the csv/parse operator. The header comment is the specification: RFC 4180 quoting, records ended by CRLF, LF or CR, blank lines skipped, short rows padded with empty strings, long rows trimmed, a leading byte order mark ignored, and empty or header only text giving an empty array. Non string input is a type mismatch. A TypeScript twin in the evaluator package follows the same operator type table. The file belongs to the operators module of the eval crate.

## The records state machine
Lines: 16-63
records turns text into a vector of vector of String. It first strips a byte order mark with strip_prefix, then keeps a handful of mutable locals: the output, the current record, the current field and two flags, quoted and in_quotes. The chars iterator is made peekable so the code can look one character ahead without consuming it, which is needed to recognise an escaped quote or a CRLF pair.

end_record is a closure that captures the output vector mutably and takes the other state as mutable references. It ignores a record that is completely empty, which skips blank lines, and otherwise pushes the current field and record using mem::take, which swaps in a default value and hands back the old one without a copy. Because the closure borrows out mutably, the loop cannot use out directly until the closure's last use, which is why the final call comes after the loop.

The while let loop is a small state machine. Inside quotes, a quote followed by another quote adds one quote character, and a lone quote leaves quote mode. Outside quotes, a quote at the start of a field enters quote mode, a comma ends the field, and a carriage return or line feed ends the record, swallowing a following line feed after a carriage return.

```mermaid
stateDiagram-v2
[*] --> Plain
Plain --> Quoted : quote at field start
Quoted --> Plain : closing quote
Plain --> Plain : comma ends field
Plain --> Plain : newline ends record
```

## Rows keyed by the header, and the operator
Lines: 64-90
parse_csv takes the first record as the header and maps each later record to an object. For each header name it inserts the cell at the same index, using get with cloned and unwrap_or_default so a missing cell becomes an empty string. Extra cells are never read, which drops them. The rows are built with ValueMap and Value::object, and collected into a vector. The function is public, so other code can parse CSV without evaluating an expression.

CsvParseOp implements StrictOperator. It checks arity of one, reads the argument as text, which fails with a type mismatch for non strings, and wraps the rows in an array value.

## Tests and how the crate uses the file
Lines: 91-200
The tests module converts parsed rows into vectors of string pairs with the helpers rows and pairs, then checks plain rows, quoted commas, escaped quotes and embedded line breaks, the three line endings, empty and header only input, blank lines and ragged rows, empty and quoted empty cells, the byte order mark, and the type mismatch for non string input. The last test builds an SExpression from JSON and runs it through eval_expr to prove the operator is wired. The registry that exposes csv/parse lives elsewhere in the operators module.
