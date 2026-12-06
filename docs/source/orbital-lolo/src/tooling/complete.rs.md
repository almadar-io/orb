## What this file is for
Lines: 1-48

This file answers one question for an editor: given a .lolo source text and a cursor position, what names are valid here? The module comment says the answer comes from the language's own tables: keywords and effect operators from the keywords module, pattern tags and props from the installed pattern registry, and installed behaviors with their traits, orbitals and typed config keys from LoloContracts. It works on text context, so it runs on the half typed, unparseable source a person is in the middle of writing. It offers only names the language or an installed package declares, and ranking them is left to the caller.

CompletionKind is an enum of nine kinds: Keyword, ImportPath, Trait, Orbital, ConfigKey, EntityField, Pattern, Prop and Operator. It derives Copy and Serialize, and a serde attribute renders the names in kebab case. Completion holds a label, a kind and an optional detail, and the serde attribute skip_serializing_if leaves the detail out of the JSON when it is None. CompletionResult holds the context name as a static string, the partial prefix and the list of candidates.

```mermaid
classDiagram
CompletionResult --> Completion : candidates
Completion --> CompletionKind : kind
```

## Pattern tables and word helpers
Lines: 50-113

pattern_props returns a reference to a static BTreeMap from a pattern name to its prop names. The map lives in a static OnceLock, a cell that can be filled once, and get_or_init runs the closure on the first call only. The closure reads the pattern registry from orbital_core_base, which is defined elsewhere, and collects keys of each props schema. The result has the static lifetime, so callers can hold references to it freely.

tag_of turns data-grid into DataGrid by splitting on hyphens, upper casing the first character of each part and collecting the parts into a String. pattern_of_tag does the reverse by scanning the keys. is_word_char accepts ASCII letters, digits, underscore and hyphen. trailing_word walks the characters of the text before the cursor backwards with char_indices and rev, takes while they are word characters, and returns the slice from the earliest of them. The returned str borrows from the input, so no copy is made.

uses_aliases scans each line for the shape uses Alias from path, trims quotes and brace characters from the path, and maps the alias to a behavior key with behavior_key_from_path, imported from the registry module.

## Bracket and brace scanning
Lines: 115-179

open_modifier_bracket finds the app or page modifier bracket that is still open at the cursor. It walks the characters with a small state machine that toggles an in_string flag on quotes and pushes or pops the offsets of brackets only outside strings. It takes the first open bracket and reads the first word of that line. For app it returns the APP_MODIFIERS slice from the parser module, for page the PAGE_MODIFIERS slice, and for a bracket that follows a pages remap entry the REMAP_PAGE_MODIFIERS slice. The return type is an Option of a pair of a slice and an offset.

in_remap_entry uses let-else to fetch the innermost open brace, then checks that its header is the word pages and the current entry starts with a path string. open_braces uses the same scanning idea for braces, and header_before returns the trimmed text of the line before a brace, which is the block header.

## Keywords by block
Lines: 181-247

TOP_LEVEL, ORBITAL_BODY, ORBITAL_REF_BODY, TRAIT_BODY, TRAIT_REF_BODY and ENTITY_BODY are constant slices of words that may start a line in each kind of block. ENTITY_BODY is empty, because an entity line starts with a free field name. block_keywords takes a header string and splits it into words. It decides whether the block is a reference form by checking whether the third word is an equals sign, and then matches on the first word to pick a table, returning None when a line may start with a free name, as in a state's events.

enclosing_entity_fields finds the orbital that contains the cursor by searching backwards for the word orbital, finds its entity block by brace matching with find, and reads each line as a name and a type with split_once. A guard checks that the name is made of word characters, and then and then_some style then builds the pair. Every step uses let-else, so any missing piece returns an empty vector.

## Filtering results
Lines: 249-275

filtered takes a prefix, a context name and any iterator of Completion values. The parameter type impl IntoIterator with an Item bound is a generic argument that accepts a vector, an array or an iterator chain. It lowercases the prefix, keeps candidates whose label starts with it, removes duplicates by inserting each label into a BTreeSet and keeping the ones for which insert returned true, and sorts by label. none builds the empty result with the context none.

## The complete function
Lines: 277-355

complete is the public entry point. It clamps the offset to the source length and moves it back until it lies on a character boundary, so a cursor inside a multibyte character never causes a slicing panic. It then takes the text before the cursor and the current line.

The function is a series of checks, each returning early with a CompletionResult. First, if the cursor is inside the quoted path of a uses line, it asks the contracts value for the import paths, with and_then and ok to turn a Result into an Option, and offers them. Then it finds the trailing word and the text before it, called lead. If a modifier bracket is open, it offers either the keys not yet written or, after a key such as access or indexing, the allowed values.

## Reference, field and tag contexts
Lines: 357-461

The next contexts are chosen by what lead ends with. A suffix of dot traits dot or dot orbitals dot means a reference through an alias. The loop over an array of tuples strips the suffix, finds the alias, looks the behavior up with zip and and_then, and offers trait or orbital names from its maps. The at entity dot suffix offers the enclosing orbital's fields with their types as detail. The trait dot suffix offers traits declared in this file.

When the last open angle bracket is not closed, the cursor is inside a JSX tag. With no whitespace yet, it offers pattern tags. After the tag name, it works out whether the cursor is in a value and, if not, offers the pattern's props, minus the ones already used, which it collects into a set by splitting each attribute on its equals sign.

## Config keys, effects, field types and keywords
Lines: 463-554

For config keys, the function reads the open braces and uses a slice pattern, with two trailing elements bound as outer and inner, to see that the cursor is in a config block of a reference. It parses the header's target such as Alias.traits.Name by splitting on dots, using the question mark inside a closure that returns an Option, and then fetches that trait's or orbital's typed config from the behavior contract and offers its keys with their types.

An open parenthesis offers the effect names from the vocabulary. Inside an entity body after a colon, it offers the type words from the vocabulary. At the start of a line, it offers the block's allowed keywords from block_keywords. If none of the checks matches, it returns the none result.

```mermaid
flowchart LR
A[complete] --> B[uses path]
A --> C[modifier bracket]
A --> D[references]
A --> E[JSX tag and props]
A --> F[config keys]
A --> G[3 more contexts]
```

## Tests
Lines: 556-828

The test module builds a LoloContracts value with from_parts, one standard behavior with a trait and typed config, and one package behavior with an orbital. The helper at takes text with a pipe as the cursor marker, removes it and returns the offset, and labels extracts the candidate labels. There are tests for import paths, trait and orbital references, config keys, entity fields, pattern tags and props, effects after a paren, keywords at the start of a line in each kind of block, field types after a colon and controls that show where nothing should be offered.

One edge test checks that every scoped keyword exists in the parser vocabulary. Another checks that an unknown alias offers nothing, and that an offset in the middle of a multibyte character snaps back to its boundary. The remaining tests cover the app and page modifier brackets and the remap entry bracket.

## How the crate uses it
Lines: 828-828

complete is the one public function, used by editor and command line tools that live outside this file. It relies on the vocabulary from the keywords module, on APP_MODIFIERS and related slices from the parser, and on LoloContracts from the registry module, which are all defined elsewhere in the crate.
