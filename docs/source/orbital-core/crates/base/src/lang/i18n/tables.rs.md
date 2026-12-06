## What this file is for
Lines: 1-17
This file holds the vocabulary tables of the i18n module: the built-in English vocabulary and, together with it, every installed language pack. English is the grammar the binary implements, and its table is a JSON file synced from the core TypeScript package by a sync step. The other languages come from the packs module.

The imports are the crate's from_json_str, the cfg-gated std prelude, serde's Deserialize and Serialize derives, BTreeMap and the crate's OnceLock.

I18nMeta is a small struct with a language code, a name and an rtl flag for right-to-left scripts. It derives Debug, Clone, PartialEq and Eq as well as the two serde traits, which lets it be read from and written to JSON.

```mermaid
flowchart LR
A[en.json] --> B[english]
C[Language packs] --> D[definitions]
B --> D
D --> E[Lang tables]
```

## The definition struct
Lines: 19-53
I18nDefinition is one language's vocabulary. It has a meta field and fourteen sections, keywords, shapes, tags, categories, capabilities, annotations, sigils, effects, types, units, literals, reserved_events, orb and operators, each a BTreeMap from the English word to the native word. The struct is annotated with rename_all camelCase, so reserved_events appears in JSON as reservedEvents. Each section field has serde(default), so a pack may leave a whole section out and it deserialises as an empty map. The doc comment states the consequence: English spellings stay legal where a word is left out.

BTreeMap is chosen over HashMap because it keeps keys sorted, which makes iteration and any output deterministic. The coverage and lang modules rely on the field names and the section names being identical.

## English and the definitions map
Lines: 55-75
english returns a static reference to the built-in definition. A function-local static OnceLock holds it, and get_or_init parses the JSON embedded at compile time with include_str!, expecting it to be valid because it ships inside the binary. Returning a reference to a static means every caller shares one copy.

definitions returns a static BTreeMap from language code to definition. It calls the packs module's vocabulary_packs, and if that fails it panics with the error's code and text. The doc comment explains why panicking is acceptable here: entry points surface a broken pack as a structured error through a preflight step in language_data, so reaching this panic means someone skipped it. It starts from English and inserts a clone of each pack's definition under its code.

## How the crate uses this file
Lines: 75-75
The lang module builds its Lang values from definitions and english, the coverage module takes a map of definitions to check, the localize and translate modules reach tables through Lang, and the packs module imports I18nDefinition and english. Every vocabulary lookup in the crate therefore starts from the two functions here.
