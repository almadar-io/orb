## What this file is for
Lines: 1-82

This is the string operator family of the eval crate: concatenation, case, trim, split and join, the str/* operators, collation, and a shared regular expression dialect with its translator and cache. It sits in the operators folder beside signal, tree and vector, and uses the same pattern: a unit struct per operator implementing the StrictOperator trait.

ConcatOp builds a String and pushes the text of each argument. joinable_text, which is pub(super), renders strings, numbers, ints, bytes and booleans as text and returns a kind error for anything else, so null is refused. The next helpers validate numeric arguments and return EvalError, not panics: whole_number accepts an Int or a float without a fraction, count_arg limits a count to zero through the largest u32, index_arg accepts negative indexes, and pad_char_arg demands exactly one character, checked by pulling two items from the chars iterator and matching the tuple.

```mermaid
flowchart LR
A[joinable_text] --> B[ConcatOp]
A --> C[JoinOp]
D[count_arg] --> E[repeat and pad]
F[index_arg] --> G[StrSliceOp]
```

## Conversions, case and split
Lines: 82-183

StrToNumberOp matches a string and converts it with js_number_from_text; NaN becomes null. StrToIntOp uses the standard parse::<i64>, so only an optional sign and ASCII digits are accepted, and map_or turns a failed parse into Null. UpperOp, LowerOp and TrimOp use the standard library, with upper and lower being Unicode aware.

SplitOp has a special case for an empty delimiter, which splits into characters; otherwise it splits on the delimiter. JoinOp uses require_array and collects a mapped iterator into Result of Vec of String, so one bad element returns the error. collect into Result is a standard way to stop at the first failure.

## Searching and replacing
Lines: 185-343

StrLenOp counts characters, not bytes. StrIncludesOp, StrStartsWithOp and StrEndsWithOp use the corresponding str methods. StrReplaceOp uses replacen with a count of one, and StrReplaceAllOp uses replace.

StrReplacePatternOp requires three strings, compiles the second with compile_shared_regex, and gives null for a pattern outside the dialect. StrFindPatternOp returns every match as an object with start, end and text, counted in characters. find_each_match converts the starting character offset to a byte offset with char_indices chained with a final end position, then loops with find_at, counting characters between matches. For an empty match it advances by one whole character using len_utf8, so it never lands inside a multibyte sequence.

```mermaid
sequenceDiagram
participant O as StrFindPatternOp
participant C as compile_shared_regex
participant F as find_each_match
O->>C: pattern
C->>O: Regex or None
O->>F: regex text offset
F->>O: list of match objects
```

## Templates, slices and padding
Lines: 345-477

StrTemplateOp replaces double brace keys. It scans with find on a borrowed string slice that moves forward through rest, pushes the text before each open brace, looks the key up in the object, and either writes its text and skips past the close braces or writes a single brace and goes on. Because it never rescans the substituted value, a placeholder inside a value is not expanded.

StrSliceOp converts the string to a Vec of char so it can slice by characters, resolves negative indexes from the end with max, and returns an empty string when start is not before end. StrPadStartOp and StrPadEndOp repeat a pad character with std::iter::repeat_n and collect into a String.

## Case helpers and truncation
Lines: 479-687

StrCapitalizeOp upper cases the first character and lower cases the rest. StrTruncateOp keeps max_len characters with take and then adds a suffix, defaulting to three dots; the suffix is extra. StrTrimStartOp, StrTrimEndOp, StrRepeatOp and StrReverseOp are short. StrTitleCaseOp and StrCamelCaseOp use split and enumerate, and each rebuilds words with a first character upper cased.

case_words is shared by kebab and snake case. It scans a Vec of char with a manual state machine: it breaks at non-alphanumerics, at a lower to upper step and at the end of an upper case run, so HTTPServer gives http and server. StrKebabCaseOp and StrSnakeCaseOp join the words with a dash or an underscore.

## Collation and the start of the regex dialect
Lines: 689-900

root_collator builds an ICU root locale collator from compiled data, so every target gives the same order. StrCollateOp compares two strings and maps the Ordering enum to minus one, zero or one. StrCollateKeyOp writes the sort key into a byte vector and encodes it as hex, so sorting by that string sorts by collation; the let with an irrefutable Ok pattern works because the error type cannot occur.

Constants then fix the dialect: the escapes that are syntax, the list of Unicode general categories, a repeat limit of 1000 and the exact JavaScript whitespace set. regex_control_escape maps n, r, t, f and v. regex_hex_at reads fixed width hex digits from a char slice. regex_property_end checks a property name against the allowed list. ClassAtom is an enum of a single code point or a prebuilt set. regex_class_atom parses one member of a character class and regex_class translates a whole class, writing each character as a hex escape and verifying ranges.

```mermaid
classDiagram
class ClassAtom
class Char
class Set
ClassAtom <|-- Char
ClassAtom <|-- Set
```

## The shared dialect translator
Lines: 901-1014

regex_braces parses a repeat such as n, n or more, or n to m, using a closure that mutates an index passed by mutable reference and refusing counts above the limit. translate_shared_regex is the core: it walks a Vec of char, tracks the group depth and whether the previous item can take a quantifier, and appends equivalent regex crate syntax. Only non-capturing groups of the form open paren, question mark, colon are allowed. The dot becomes a class that excludes the JavaScript line terminators, digit and word classes are written out in ASCII, word boundaries are forced to ASCII with an inline flag, and anything unknown returns None. The final then_some returns the string only if parentheses balance. The comment names the TypeScript twin and the vectors file that pins both.

## Replacing and caching compiled patterns
Lines: 1016-1059

replace_each_match follows ECMAScript global replace rules: an empty match after a non-empty one still counts, and after an empty one the search resumes one code point later.

compile_shared_regex is public. It keeps a process wide LRU cache, a Mutex around lru::LruCache in a OnceLock, remembering failures too, so a bad pattern is not translated again. Cloning a Regex is cheap because it shares its program.

## Tests and crate use
Lines: 1061-1338

The tests cover the cache answering the same on repeated calls, invalid patterns, keys on exact text, eviction beyond 1000 entries, a timing print, str/to-int accepted and refused inputs, collation, type errors for non-string operands, count and pad checks, concat and join with scalars, integer results, and find-pattern offsets in characters including empty matches.

Elsewhere in the crate, the system validation file calls compile_shared_regex and joinable_text is reachable by sibling modules. The operator table, defined elsewhere, registers these structs.
