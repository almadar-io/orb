## What this file is for
Lines: 1-47

This module is a lexer for lolo source, written in TypeScript as the JS-path mirror of the Rust lexer. The header says it exists so the JS side can rewrite a program's vocabulary without re-implementing the parser. Every token carries its span, so a consumer can splice replacement text into the original source and keep every comment, blank line and alignment. The character classes are generated from the Rust lexer into a tables file, so the two lexers agree on which characters can start or continue an identifier.

The imports are three range lists and the CodePointRange type from that generated file. LoloTokenKind is a union of eight kinds: comment, string, number, identifier, literal, sigil, payload-sigil and punct. LoloToken is an interface with the kind, a start offset in UTF-16 code units, an exclusive end, a text field and a textStart. For identifiers the text is the word itself, for sigils it is the name without the prefix, and otherwise it is the raw slice.

## Character classes
Lines: 48-66

inRanges looks up the code point at a position in a sorted list of ranges using binary search. It sets low and high indexes, takes the midpoint with a right shift, compares the code point with the range bounds, and returns zero when not found, one for a BMP character, or two for a code point above the 16-bit range, which occupies a surrogate pair. Returning the width lets the lexer advance by the right number of code units. DIGIT is a regular expression, and three small arrow functions wrap inRanges for identifier start, identifier continuation and sigil continuation.

Strings in JavaScript are UTF-16, and codePointAt reads a whole code point even when it spans two units, which is why the width matters.

```mermaid
flowchart LR
A[source string] --> B[lexLolo]
C[generated range tables] --> D[inRanges]
D --> B
B --> E[LoloToken list]
```

## The lexLolo function
Lines: 67-231

lexLolo never throws. Its comment says an unterminated string or block comment runs to the end of input and is returned as that token, because callers render source they did not necessarily write, such as a docs fence or an editor buffer mid-keystroke, and must degrade to translating nothing.

An inner push function records a token, taking the text and text start from the span unless given. The main while loop looks at one character at a time. Whitespace is skipped. A hash begins a block comment when followed by an equals sign, ending at the closing marker, or a line comment. Two semicolons begin a line comment. A double quote begins a string that handles backslash escapes by skipping two characters.

An at sign followed by an opening parenthesis is punctuation, for an inline trait reference, and otherwise it begins a sigil whose name is read with the sigil range test. A question mark begins a payload sigil, which may be bare. A minus sign may start an arrow, a double dash, a negative number, or a bare identifier that stands for the subtraction operator. Digits start a number. The characters equals, bang, less and greater form a one or two character token: a lone equals or bang is punctuation, and the two-character form is an identifier, an operator. Plus, star, slash and percent are identifiers. An identifier start begins a word, and the words true, false and null become the literal kind. Everything else is punctuation, with a double colon emitted as one token to match the Rust lexer.

The i18n index re-exports lexLolo and the token types, and the localize module uses the token stream to rewrite vocabulary by span.
