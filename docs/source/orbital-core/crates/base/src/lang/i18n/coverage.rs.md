## What this file is for
Lines: 1-42
This module is the i18n coverage gate in the base crate's lang::i18n folder. For every language other than English, every vocabulary section has to carry exactly the English key set, with no missing keys, no orphan keys and no empty values, and a few uniqueness rules must hold. The module comment says that checking that the lolo parser's own Vocabulary agrees with English is a separate check owned by orbital-lolo; this file only compares the tables with each other.

The imports are the usual cfg-gated std prelude for no_std builds, LOLO_FIRST_TOKEN_KEYWORDS from the sibling lang module, I18nDefinition from the tables module, and BTreeMap.

ProblemKind is an enum with six variants: Missing, Orphan, Empty, SelectorNotUnique, Collision and Inconsistent, each documented. CoverageProblem is a plain struct with the language code, section, kind, key and a free-text detail. Both derive Debug, Clone, PartialEq and Eq, which makes them easy to compare in tests and to print in reports.

```mermaid
flowchart LR
A[Language tables] --> B[check_translation_coverage]
C[English tables] --> B
B --> D[CoverageProblem list]
```

## Sections and lookup
Lines: 44-79
SECTIONS is a constant array of fourteen section names. Its length is part of its type, so adding a section means changing the number. section_map maps a section name to a reference to the matching BTreeMap field of an I18nDefinition. The function declares one lifetime a, which says the returned reference lives as long as the definition passed in, while the section name argument has an unrelated lifetime. An unknown name panics, since the names come only from the constant array.

The use of a string match here, instead of looking up in a map, keeps every section reference statically typed to the struct field. The cost is that a new field in I18nDefinition needs a new arm here, and in the test helper below.

## Key set checks
Lines: 81-126
check_translation_coverage takes a reference to a BTreeMap of language code to definition and returns a vector of problems. A let else returns an empty list when there is no English entry. For each language other than en and each section, it walks the English keys and looks them up in the language's map. A missing key is Missing, a key with an empty value is Empty, and a key present with a value is fine. Match arms with a guard, Some(v) if v.is_empty(), express the empty case. Then it walks the language's keys and reports any that English lacks as Orphan.

BTreeMap keeps keys sorted, so the order of problems is deterministic. The doc comment promises that the list is never truncated, and the function builds the whole list before returning it.

## Collisions and inconsistencies
Lines: 128-173
The second pass looks for ambiguity inside one language. For each section it builds a temporary BTreeMap from value to key. If inserting a value returns Some, two English words in that section share the same native spelling, which is a Collision. insert returns the old value when the key already existed, and the code uses that return value as the test.

The third pass finds words with two spellings across sections. It records the first section and value seen for each English key in a map holding a tuple of two string slices, then reports an Inconsistent problem when a later section gives a different value. The detail field is built with format! and names both sections. The maps hold borrowed slices of the definitions, so no strings are copied in the common case. The guard Some((base_section, base_value)) if *base_value != value.as_str() destructures a reference to a tuple and compares string slices.

## Selector uniqueness
Lines: 174-210
A language is chosen for a file by the first token of a lolo program, or by the key for orbitals in an orb document. Those words must therefore be unique across languages. The function builds a map from native word to a list of language, section and key tuples. It loops over all definitions, including English, and over LOLO_FIRST_TOKEN_KEYWORDS, adding each translation, and adds the orbitals key from the orb section. entry with or_default is the idiom for a map of vectors.

For each word that appears under at least two distinct languages, found by collecting the language codes into a BTreeSet, it adds a SelectorNotUnique problem for every use. The function then returns the whole problem list.

```mermaid
stateDiagram-v2
Keys --> Key_set_checked : missing orphan empty
Key_set_checked --> Collisions_checked : same spelling
Collisions_checked --> Consistency_checked : two spellings
Consistency_checked --> Selectors_checked : first token words
Selectors_checked --> Done
```

## Tests and how the crate uses this file
Lines: 212-334
The test module defines complete, which clones the English definition, changes its code and name, and prefixes every value with the language code, so the result has the same keys and distinct values. Its match over section names gives a mutable reference to each map in turn, and the last arm covers operators. defs_with builds a two-entry map, and key_problems keeps only Missing and Orphan problems as tuples.

The tests check that a full pack has no key problem, that removing an orb key and adding an extra effect reports an orphan and a missing key in order, and that an orphan operator and an empty value are both found. A test guarded by cfg(feature = std) discovers the installed vocabulary packs with discover_vocabulary_packs, from a directory given by the ORB_VOCAB_PACKS_FROM variable or the current directory, builds a definition map with English plus each pack, and asserts that there are no key problems, formatting every problem in the failure message.

The rest of the crate uses check_translation_coverage as a gate: the pack loader and release checks can call it to refuse a language pack that does not match English. Where the callers live is not shown in this file.
