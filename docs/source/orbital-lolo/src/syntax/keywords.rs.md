## What this file is for
Lines: 1-25

This file is the .lolo parser's own vocabulary. The module comment calls it the source of truth for every reserved word, checked against each keyword call site in the parser, the primitive type list, sigil roots, tags, capabilities, tick units and literal words. The kernel's i18n tables, which translate the language into other human languages, are checked against this list and never the other way round. A debug assertion in the parser's keyword helpers catches a new inline keyword that is missing here.

Vocabulary is a plain struct with twelve fields, one per section: keywords, shapes, tags, categories, capabilities, annotations, sigils, effects, types, units, literals and reserved_events. Every field has the type of a reference to a slice of string references, both with the static lifetime. A static lifetime means the data lives for the entire program, which is what string literals compiled into the binary have. The struct derives serde Serialize with a rename rule that turns field names into camelCase, so a tool can print the vocabulary as JSON.

## The word lists
Lines: 27-356

Each section is a private constant slice of string slices. KEYWORDS is the longest and covers structural words such as app, orbital, uses, entity, trait, state, page, emits, listens, ticks, config, when and every, the OS capability names such as fs, exec and net, the orbital reference body words such as pages, omit, only, roles and extend, and the page modifier words such as access, title and notFound. SHAPES has the five shape words Entity, Trait, Page, Orbital and Event.

TAGS lists entity and trait bracket words such as persistent, runtime, shared, client, optimistic, server, background and visible. CATEGORIES is an empty slice, because trait categories were retired. CAPABILITIES lists the words of the persist action and capability set. ANNOTATIONS lists the at-sign words such as key, unique, description, tier, rebindable, read, invariant, holds and ensures. SIGILS lists roots such as entity, payload, state, now, config and user. EFFECTS lists s-expression heads such as set, fetch, persist, emit, navigate, render-ui and the credential and oauth operators. TYPES lists primitives and special type words, including numeric widths. UNITS has the five duration suffixes, LITERALS has true, false and null, and RESERVED_EVENTS has INIT.

The doc comment above each list names the parser files and functions that use it, and some record discrepancies, such as an icon annotation that the page parser accepts but the translation tables did not list. Because these are const slices of fixed values, they cost nothing at runtime and appear in the binary as read-only data.

## Accessors
Lines: 358-388

vocabulary returns a reference to a static Vocabulary value. Inside the function body, a static item named V is declared with all twelve slices, and the function returns a reference to it. Because the static lives for the whole program, the return type of a reference with the static lifetime is valid. No allocation or lazy initialization is needed, since every field is a constant.

is_known_keyword checks whether a word appears in any of the six sections the parser treats as reserved at call sites: keywords, shapes, tags, categories, capabilities and annotations. It uses the contains method of slices and chains the checks with the or operator, so it stops at the first match. The parser's debug assertions call it, as the doc comment says, so a new literal fails the parser's tests until it is added here.

```mermaid
flowchart LR
A[Word lists] --> B[vocabulary]
B --> C[is_known_keyword]
B --> D[vocab_sections]
```

## Checking against the translation tables
Lines: 390-481

section_by_name maps a section name to a BTreeMap field of an I18nDefinition, a type from orbital_core_base. It takes a reference with the lifetime a and returns a reference with the same lifetime, which tells the compiler the result borrows from the definition. An unknown name panics, since a wrong name is a bug in this file, not a user error. vocab_sections returns a fixed size array of twelve pairs of a name and a slice, so the checks can loop over every section.

vocabulary_vs_en_problems compares the English table with the parser's list in both directions. For each section it first reports keys that are in the table but not in the list, then words in the list but not in the table, and returns a vector of problem strings. An empty vector means they agree exactly. non_english_coverage_problems goes through every other language and reports each word that is missing or empty. It matches on the lookup result and uses a guard, Some(v) if v.is_empty, to separate empty from present. Both functions are public so the orb i18n check command can reuse them, which avoids a second copy of the logic.

```mermaid
sequenceDiagram
Check->>vocab_sections: sections
Check->>section_by_name: table for each section
Check->>Check: compare keys and words
Check-->>Caller: problem strings
```

## Tests and use in the crate
Lines: 483-520

The tests check that every number width name from orbital_core_base is in TYPES, that the English table matches the parser vocabulary exactly, and that every non-English language covers every entry. The last test is documented as expected to fail until the Arabic and Slovenian tables are complete, and its message prints every problem without truncation.

The lexer and parser call into this module for keyword checks, and the command line uses the two problem functions. Those callers are defined in other files.
