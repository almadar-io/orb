## What this file is for
Lines: 1-34

This file is the tokenizer for the .lolo surface language. It turns source text into a vector of Token values, each with a Span, so that the parser and the lowering passes can report file, line and column precisely. Tokens can be produced all at once by tokenize, or on demand through LazyTokens.

It imports Comment and Span from the ast module and LexError from the error module. MAX_EXACT_INTEGER is a constant, 2 to the 53 minus 1, the largest integer a JavaScript host holds exactly. Three small public functions classify characters: is_ident_start accepts letters and underscore, is_sigil_continue accepts letters, digits, underscore and dot, and is_ident_continue accepts letters, digits, underscore, slash and hyphen. They use the char methods is_alphabetic and is_alphanumeric, which understand all of Unicode, so identifiers in other alphabets work.

Token is a struct holding a TokenKind and a Span, and it derives Debug, Clone and PartialEq so tests can compare tokens directly.

## Token kinds
Lines: 35-94

TokenKind is an enum whose variants fall into three groups. Punctuation has no data: parentheses, brackets, braces, Colon, DoubleColon, Comma, Pipe, Arrow, DashDash, DashArrow, UnicodeArrow, Bang, Question, Dot, Equals, Star, Plus, Slash, Ampersand and AtParen. Atoms carry data: Identifier, Lifecycle, Sigil and PayloadSigil hold a String, String holds the text, Integer holds an i64, Number holds an f64, Boolean holds a bool, and Null is a unit variant. Layout has Newline and Eof.

An enum in Rust is a sum type, and each variant may hold different data. Because the enum has an f64, it can derive PartialEq but not Eq, since floating point values do not have a total equality. The comments explain the less obvious ones: a double colon is one token, an at sign followed by a parenthesis is a single AtParen token for the inline trait reference sugar, and a dollar name is a Lifecycle token that only a listens head may use.

```mermaid
classDiagram
Token --> TokenKind : kind
Token --> Span : span
TokenKind <|-- Identifier
TokenKind <|-- Sigil
TokenKind <|-- Integer
TokenKind <|-- 20 more variants
```

## Entry points and lazy lexing
Lines: 96-141

tokenize returns a Result of a vector of tokens or the first LexError. It calls tokenize_with_comments and keeps only the first element of the pair, written with the zero field of a tuple. tokenize_with_comments creates a Lexer from a borrowed string, using Cow, runs it and returns the tokens and comments. Cow, short for clone on write, can hold either a borrowed or an owned string, and here it lets one Lexer type serve both uses without copying when borrowing is enough.

LazyTokens is a pub(crate) struct wrapping a Lexer with the static lifetime, which is why its constructor copies the source with to_owned into Cow::Owned. The fill method steps the lexer until the caller's vector holds a given number of tokens or the source has ended, and moves the new tokens over with append. The doc comment says the purpose: reading a header never lexes the body. done and here report the state, and here builds a zero length Span at the current position.

## The Lexer struct
Lines: 143-197

Lexer has the lifetime parameter a because it holds a Cow of a string slice. Its fields are the source, a byte offset pos, a count of characters read, the line and column, the tokens and comments collected, a done flag, and drained_newline, which remembers whether the last token handed to a reader was a newline, so that runs of newlines collapse across a hand-off.

peek looks at the next character by slicing the string from pos and calling chars().next(). peek_n does the same with nth. advance reads one character, adds its UTF-8 length to the byte offset, increments the character count and updates the line and column, using the question mark on an Option. run loops on step until it returns false. Columns count characters, not bytes, because the position is kept separately from the byte offset.

```mermaid
flowchart LR
A[run] --> B[step]
B --> C[peek]
B --> D[advance]
B --> E[tokens]
```

## The step function
Lines: 199-530

step reads one lexeme and returns a Result of a bool, with false meaning the source has ended. It peeks at one character and matches on it. Spaces, tabs and carriage returns are skipped. A newline is collapsed so that only one Newline token appears in a run, by checking the last token or the drained_newline flag. A hash starts a line comment, or a block comment if an equals sign follows, and two semicolons start a line comment too, which is a match arm with a guard.

Single character punctuation arms push a token with a one column Span. The colon arm looks ahead for a second colon. The exclamation mark arm gives either an identifier named with a not-equals sign or Bang. A question mark gives PayloadSigil with the name that follows, or an empty one. The at sign gives AtParen or a Sigil. A quote calls lex_string. A hyphen gives Arrow, DashDash, a negative number or a plain minus identifier. Operators such as plus, star, slash, percent and the comparisons become Identifier tokens, which lets the parser treat operators like any s-expression head. A digit calls lex_number, a dot gives Dot, and an identifier start calls lex_identifier_or_keyword. A dollar followed by a letter gives a Lifecycle token. Anything else returns LexError::UnexpectedChar.

When the source ends, step pushes one Eof token and returns false. Match arms with ranges such as 0 to 9 and with guards show how a single match can replace a long chain of conditions.

## Comments, strings and escapes
Lines: 532-677

skip_line_comment reads to the end of the line, trims trailing spaces, and records a Comment with the line number if any text remains. lex_block_comment reads from the hash equals opening to the equals hash closing, adding every character to a string, and returns UnterminatedBlockComment at the end of input. Comments are kept as trivia, so the formatter can write them back.

read_dotted_ident collects characters accepted by is_sigil_continue. lex_string consumes the opening quote and loops over characters. A backslash starts an escape and a match handles n, t, r, a quote, a backslash, a slash, a dot kept as backslash dot for the path splitter, and u for a Unicode escape. Any other escape returns InvalidEscape, and the end of input returns UnterminatedString.

lex_unicode_escape reads a brace delimited run of one to six hex digits. It defines a closure named bad that builds a LexError with the stored line and column, and uses it at each failure. A closure is an anonymous function that captures variables, here the line and column, from its surroundings. It converts the digits with u32::from_str_radix and then with char::from_u32, which returns None for surrogates and values above U+10FFFF. The map_err and ok_or_else calls turn those failures into errors.

## Numbers and identifiers
Lines: 679-746

lex_number collects digits and at most one dot that is followed by a digit, with an optional leading minus. With a dot it parses an f64 and pushes TokenKind::Number. Without one it parses an i64, and if the magnitude, taken with unsigned_abs, is over MAX_EXACT_INTEGER it returns InexactInteger, since no host would hold the value exactly. The parse errors are mapped to InvalidNumber with map_err.

lex_identifier_or_keyword reads characters accepted by is_ident_continue, so names like array/map and baz-qux are one token. It then turns the words true, false and null into Boolean and Null tokens and everything else into Identifier. Keywords such as state or trait stay identifiers, and the parser decides what they mean.

## Tests, part one
Lines: 748-900

The test module starts with ranges, a helper that scans every code point and builds the inclusive ranges that a character class accepts. lexer_tables_ts formats those ranges as TypeScript source for the three classes. The test ts_lexer_tables_is_current compares that text with the committed generated file in the TypeScript shell, or rewrites it when the environment variable LEXER_TS_WRITE is set. This keeps the Rust lexer and the TypeScript tables in sync from one definition. A helper named kinds tokenizes a string and drops newline and end tokens.

The first tests cover punctuation, keywords staying identifiers, identifiers with hyphens, namespaced identifiers, sigils, payload sigils, strings with escapes, a string that spans lines and has its own length, and an identifier with a non ASCII letter whose span length counts characters.

## Tests, part two
Lines: 901-1000

The next tests cover integers, floats, booleans and null, arrows, comparison operators, arithmetic operators, and the three comment forms. Each uses the kinds helper and compares the result against a vector of expected TokenKind values with assert_eq.

## Tests, structure and errors
Lines: 1001-1153

These tests lex small pieces of real syntax: an s-expression, a nested one with a payload sigil, an object literal, an array literal, a state block, a required field with a bang, a double colon and an ampersand. There are also tests for a single colon staying a Colon, a stray dollar character giving UnexpectedChar, and an unterminated string. The matches macro checks the error variant without comparing its fields.

## Unicode escape tests and use
Lines: 1154-1191

string_of tokenizes a source and returns the first string token. The tests check that Unicode escapes lex to the right scalar value, including the boundary U+10FFFF and an escaped backslash, and that eight kinds of invalid escape produce an InvalidUnicodeEscape with a message that contains an expected phrase.

The parser reads the tokens from this file, either through tokenize or through LazyTokens and its fill method, and the formatter uses the comments. Those callers are defined in other files. The TypeScript shell reads the generated tables built from the three character class functions.
