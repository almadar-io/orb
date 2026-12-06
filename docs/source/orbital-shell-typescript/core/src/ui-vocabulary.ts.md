## What this file is for
Lines: 1-27
This file builds the UI vocabulary that the language lints check against. The header lists its contents: valid slots, base item-action props, Lucide icon names, built-in theme keys, delivery-only binding roots and the keys of @event.source. The build tool tsup writes it to dist/language/ui-vocabulary.json, and the orb binary and the lolo lints read that same file, so the lists live once in TypeScript and every checker reads the generated data.

UiVocabularySchema is a z.strictObject, a Zod object that rejects unknown keys. It has six arrays of non-empty strings. UiVocabulary is derived with z.infer. ThemePresetKeys is an interface with a name, tokens and optional variants, and it uses unknown for the loosely typed parts because only the key names matter here.

## The constant lists
Lines: 28-55
ITEM_ACTION_BASE_PROPS, DELIVERY_ROOTS and EVENT_SOURCE_KEYS are readonly string arrays. The first lists the base props of an item action such as label, event, icon and confirm, the second lists the delivery-only binding roots such as event and prevStates, and the third lists the event source keys such as orbital, trait, transition and originClientId. The readonly array type means a consumer may read but not change them.

## Building the vocabulary
Lines: 56-76
themeKeys takes a list of presets and returns sorted keys. A preset with tokens adds name-light, and a preset with a dark variant adds name-dark. The optional chaining preset.variants?.dark reads safely when variants is missing. buildUiVocabulary parses an object through UiVocabularySchema. It spreads UI_SLOTS, imported from types/effect, into a fresh array, and splits the Lucide icon text on newlines, trims each line and drops blank ones. Parsing the result with parse validates the data before it is written.

```mermaid
flowchart LR
A[Theme presets] --> D[buildUiVocabulary]
B[Lucide icon text] --> D
C[UI_SLOTS] --> D
D --> E[UiVocabulary]
```

The tsup.config.ts file in this package calls buildUiVocabulary in its onSuccess hook and writes the result to dist. The core build therefore produces ui-vocabulary.json.

```mermaid
flowchart LR
A[UiVocabularySchema] --> B[parse]
B --> C[ui-vocabulary.json]
```
