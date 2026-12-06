## What this file is for
Lines: 1-67

This is the main module of the i18n folder in the TypeScript core package. It holds the vocabulary tables of the lolo and orb language. English is built in and canonical, and every other language is a language pack, an npm package that declares orbVocabulary, which a host registers with registerVocabulary. The header says this module is the JS-path owner of the section contract that a separate i18n document describes.

The imports are two JSON files, the notation list and the English table, two constants from a generated tables file, LOLO_FIRST_TOKEN_KEYWORDS and RTL_LOCALES, and kernelEvaluator from the kernel-evaluator module. LanguageCode is a string alias, and the two constants are re-exported.

localeDirection returns rtl when the locale is in RTL_LOCALES. pathLocale takes the first path segment after stripping leading slashes and finds it in the declared locales. localeOfPath falls back to the first declared locale, and its comment calls it a twin of a Rust function. I18N_SECTIONS is an array of thirteen section names ending with as const, so I18nSection, defined with typeof and an indexed access, becomes a union of those literals. I18nMeta has a code, name and rtl flag. I18nTables is an intersection of a meta object and a record from every section to a string record. OperatorTables carries operator spellings, supplied by the caller because core must not import std.

## Validating loaders
Lines: 68-198

The comment explains the loader builds tables from raw JSON without a type assertion. It throws on real structural corruption but tolerates a missing section as empty, since a language pack may translate only part of the vocabulary, and the coverage gate reports incompleteness later.

RawI18nTable has every field typed as unknown. The type guards isPlainObject, isRawI18nTable, isStringRecord, isLanguageCode and isI18nMeta narrow unknown values step by step; isLanguageCode uses a regular expression. emptySections builds an object with an empty record for every section.

parseI18nTables checks the object and meta, then loops over the sections, collects names of malformed sections into a list, and throws one error naming them all. parseNotationKeys validates the notation file, and parseOperatorTables validates operator tables. ORB_NOTATION_KEYS is a ReadonlySet built from the notation file; the comment says these design-system token names are deliberately absent from the language vocabulary. englishTables is parsed from the English file when the module loads.

Narrowing unknown through type guards is how TypeScript checks external data without a cast.

```mermaid
flowchart LR
A[raw JSON] --> B[isPlainObject]
B --> C[isI18nMeta]
B --> D[isStringRecord]
C --> E[parseI18nTables]
D --> E
E --> F[I18nTables]
```

## Registering and querying packs
Lines: 199-303

VocabularyPack is an intersection of I18nTables and OperatorTables. parseVocabularyPack combines the two parsers. registeredPacks is a module-level Map from language code to pack, which means registration is per process.

registerVocabulary refuses to replace English, treats an identical pack as a no-op, and refuses a different pack under an existing code. Otherwise it asks the kernel, through kernelEvaluator().validatePacks, for the verdict on the combined packs; if no kernel is installed, that throws, per the comment. It then builds core and std tables and calls checkI18nCoverage, keeping only collision problems of the combined effects and operators section for this language, and throws listing them. Only then does it store the pack.

installedLanguages returns en followed by sorted registered codes. getVocabulary returns a table or throws with install advice. vocabularyOperators returns a pack's operators. aliasMap builds a map from native word to English word for one section, and requires an operator table for the operators section. languageOfLoloFirstToken and languageOfOrbTopLevelKeys detect a program's language and return a language only when exactly one matches.

## The coverage gate
Lines: 304-525

I18nProblemKind is a union of eight kinds, and I18nProblem and I18nCoverageInput are interfaces. checkI18nCoverage is the single implementation of the coverage rules and never truncates. It reports notation keys found in the orb section, missing, orphan and empty keys compared with English, collisions where two English keys share a native value within a section or across effects and operators, a selector-not-unique problem when two languages use the same translation to select a language, and operators-mismatch when a language's operator set differs from the canonical set. Maps keyed by value group the duplicates, and the comments note that the same English word appearing in both effects and operators is one concept, not a collision.

reportIdenticalToEnglish is informational and not part of the gate, since a language such as Slovenian legitimately keeps some loanwords.

```mermaid
stateDiagram-v2
[*] --> Parsed
Parsed --> Validated : kernel validatePacks
Validated --> Checked : checkI18nCoverage
Checked --> Registered : no fatal collision
```

## Forward direction and how the crate uses it
Lines: 526-538

The last lines re-export lexLolo and its token types from the lolo-lexer file and localizeMap, localizeLoloSource, localizeOrbValue and LocalizeLoloOptions from the localize file. These handle the forward direction from English to native words.

Other modules of the crate read vocabularies through getVocabulary and the language detectors, and hosts register packs. Node hosts read installed packs through a separate language-data module, which is defined elsewhere.
