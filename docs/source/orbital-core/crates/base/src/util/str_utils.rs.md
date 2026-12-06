## What this file is for and the basic case converters
Lines: 1-93
This file collects string helpers shared by the Orbital crates. The header says each function is the single source of truth for a string-shape change that used to be copied across the CLI, the compiler and the TypeScript shell. It sits in the util module of the base crate and has no state: every function takes a &str and returns a String.

to_snake_case walks characters with enumerate. For each uppercase character it adds an underscore unless it is first, and lowercases it with to_ascii_lowercase. Separators are left alone. to_kebab_case is acronym-aware. It collects the characters into a vector so it can look at the previous and next ones by index, and it puts a hyphen before an uppercase letter when the previous character is lowercase, or when the letter ends an acronym and a lowercase letter follows. So HTMLParser becomes html-parser.

to_camel_case lowercases only the first character, using the iterator in a way worth noticing: it takes the first item with next, then passes the same iterator to extend to push the rest. to_pascal_case uses a capitalize_next flag. Separators set the flag, the next character is uppercased, and every other character is lowercased. Its doc comment explains other Pascal variants exist elsewhere and are deliberately kept apart.

```mermaid
flowchart LR
A[to_snake_case] --> D[case helpers]
B[to_kebab_case] --> D
C[to_pascal_case] --> D
E[9 more helpers] --> D
```

## More case helpers
Lines: 94-238
to_identifier_pascal treats every non-alphanumeric character as a separator, so a raw config sigil such as @config.knob still gives a valid symbol in generated code. to_kebab_case_simple is the naive form, a hyphen before every uppercase letter, kept separate from the acronym-aware one because callers rely on each. capitalize_first and kebab_to_pascal preserve the rest of the text. kebab_to_pascal splits on hyphens and maps each part with a match on the first character, using to_uppercase, which returns an iterator because one character may uppercase to several. It chains that iterator to the remaining characters and collects into a String.

split_to_pascal_case and split_to_camel_case preserve the tail of each word and are shared by the Android and iOS shells. split on an array of characters, ['_', '-', ' '], uses a char array as a pattern. split_to_lower_camel_case builds on the Pascal form and lowercases its first character, the spelling Swift needs for enum cases. to_title_case splits, capitalizes each word and joins with spaces.

## Escaping and identifiers
Lines: 239-337
Three escape functions follow. escape_double_quoted chains replace calls for backslash, quote, newline, carriage return and tab, suitable for C-like string syntax. escape_js_string adds the single quote. escape_python_string loops over chars with a match, handles the common escapes, and writes any other control character as a two-digit uppercase hex escape using format!. A match arm with a guard handles the control character range.

sanitize_identifier turns a name into a valid identifier: hyphens become underscores, only alphanumerics and underscores are kept, an empty result becomes _empty because a bare underscore is reserved in Swift and Kotlin, and a reserved word gets an underscore suffix. The keywords slice is passed in by the caller so each backend supplies its own list instead of this file holding language data.

literal_member_identifier turns a member of a literal union into an identifier. A word starting with a letter keeps the form returned by a caller-supplied closure, typed impl Fn(&str) -> String. Anything else becomes an underscore followed by each character, with non-alphanumerics written as underscore, hex code, underscore, so distinct members never collide.

## JavaScript number rules
Lines: 338-477
js_number_from_text mirrors JavaScript's conversion of text to a number. It trims the JavaScript whitespace set using a matches! pattern with character ranges, returns zero for empty text, handles 0x, 0b and 0o prefixes through js_radix_number, parses a sign and the word Infinity, rejects text that is not made of digits, dots, exponent letters and signs by returning NaN, and otherwise uses str::parse::<f64> with map_or.

js_radix_number reads digits in a power-of-two base bit by bit. It keeps the first 53 significant bits in a u64, a guard bit and a sticky flag, rounds to nearest even as IEEE 754 does, handles overflow to infinity and builds the result with f64::from_bits. Working at the bit level gives exact results for long literals, which parsing through floats would not.

js_number_string prints a number the way JavaScript's String(n) does, following ECMA-262 Number::toString. It handles NaN, infinities and zero, then uses Rust's exponent format to get the shortest round-trip digits, and chooses between plain digits, a decimal point or an exponent form depending on the decimal point position. The two expect calls state invariants that the format always satisfies. value.rs uses this function for to_string_value.

```mermaid
flowchart LR
A[js_number_from_text] --> B[js_radix_number]
C[js_number_string] --> D[exponent form]
C --> E[plain digits]
```

## Tests and how the crate uses this
Lines: 478-688
The tests pin each helper. One checks that literal_member_identifier keeps words and encodes operators and dotted names distinctly, with exact expected strings. Others compare js_number_string against a table of ECMA outputs, including 0.1 plus 0.2, the small and large exponent boundaries, NaN and the infinities, and contrast it with Rust's own Display. There are simple examples for each case converter, and a test named pascal_case_variants_diverge documents why the variants are separate. Escaping tests cover quotes, control characters and non-ASCII text. sanitize_identifier is tested with two keyword lists to show the list belongs to the caller.

The compiler, the CLI and the shells call these helpers when they generate code and file names, value.rs calls js_number_string and the evaluator calls js_number_from_text. Those callers are defined outside this file.
