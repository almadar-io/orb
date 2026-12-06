## What this file is for
Lines: 1-34
This file gives per-language vocabulary lookups in the base crate's i18n module. A Lang wraps one entry of the language tables and, for each vocabulary section, an inverted map from the native word to the English word, built once. The module comment states the direction rule: canonicalisation is always native to English. The parser reads whatever script the author wrote and stores the canonical English word, so every later phase, lowering, code generation and orb JSON, sees only English.

The imports are the cfg-gated std prelude, the sibling tables module with I18nDefinition, HashMap, and OnceLock from the crate's own sync module, which keeps one-time initialisation available when std is not.

SectionMap is a type alias for a HashMap from a static string slice to a static string slice. The struct Lang holds a code, a static reference to its definition, and fourteen private SectionMap fields, one per vocabulary section. The static lifetime means the definitions live for the whole process, so the maps can borrow strings from them without copying.

```mermaid
flowchart LR
A[I18nDefinition] --> B[invert]
B --> C[SectionMap]
C --> D[Lang]
D --> E[canon functions]
```

## Building the inverted maps
Lines: 36-94
invert takes a static reference to a BTreeMap of English to native strings and returns a map keyed by native. It iterates, swaps each pair, and collects, relying on FromIterator for HashMap. build_lang calls invert for each section and fills the struct.

all_langs holds a function-local static OnceLock of a Vec of Lang. get_or_init builds the vector the first time from tables::definitions(), passing each code and definition to build_lang, and later calls return the same reference. The public all function returns a slice of that vector, every known language including English. english builds its own Lang through another OnceLock from tables::english(), so English never needs a language pack. from_definition builds a one-off Lang for derived vocabularies such as an English to native fixture, and it is explicitly not part of all or the selector lookups.

OnceLock is a thread-safe cell that is written once and then read many times, which suits an immutable table that is expensive to build.

## Choosing a language by its first token
Lines: 96-132
LOLO_FIRST_TOKEN_KEYWORDS is a static slice of the six keywords that can open a lolo program: app, uses, expects, type, theme and orbital. for_lolo_first_token returns Option of a static Lang. If the token is the English keyword it returns None, since English is the default. Otherwise it searches all languages other than English for one whose translation of any first-token keyword equals the token exactly, with a comment noting that it is never a substring match. The closure compares an Option of a string slice with Some(tok), using map(String::as_str) to turn Option of a String reference into one of a slice.

for_orb_top_level_keys has an explicit lifetime a on its iterator argument, written impl Iterator with Item equal to a string slice of that lifetime. It collects the keys, returns None if the English orbitals key is present, and otherwise finds the non-English language whose orbitals translation is among the keys. The same exact-match rule applies.

## Generated lookup methods
Lines: 134-156
canon_fn is a macro_rules macro that takes an identifier for a function name and an identifier for a field name and expands to a public method taking a native string and returning Option of a static string, by calling get on that field and copied. Macros are expanded at compile time, so this saves writing fourteen nearly identical methods. The ident fragment type means the macro accepts a name token and can paste it as either a method name or a field access.

The impl block calls canon_fn fourteen times: canon_keyword, canon_shape, canon_tag, canon_category, canon_capability, canon_annotation, canon_sigil, canon_effect, canon_type, canon_unit, canon_literal, canon_reserved_event, canon_orb_key and canon_operator.

## Combined lookups
Lines: 158-204
canon_head tries the effect section first and then the operator section with or_else, since an s-expression head is either an effect word or an operator. The comment says an English word cannot be in both, a rule checked by the coverage gate in the sibling coverage module. canon_sigil_or_annotation tries sigils and then annotations, because the lexer produces the same Sigil token for both, and the parser's position decides which applies. canon_any chains eleven section lookups in a fixed order with or_else, for token positions that may hold a word from more than one section, such as a trait's modifier list.

Each combination is safe only because of the no-overlap rules the coverage gate enforces. This is a case where one module's correctness depends on a check in another, and the comments cite the rule numbers.

## Tests and how the crate uses this file
Lines: 206-224
Two small tests live at the bottom. The first checks that English canonicalisation is the identity on a known keyword and returns None for an unknown one. The second checks that all includes English and the installed first-party packs for Arabic and Slovenian.

Other modules in the crate, and the lolo parser outside it, call for_lolo_first_token and for_orb_top_level_keys to pick a language, and the canon methods to turn native words into English during parsing. Those callers are defined elsewhere.
