## What this file is for and key qualification
Lines: 1-72
This file supports message catalogs for the i18n/t operator. When a behavior writes a key such as hero.title, lowering qualifies it with the behavior's own name, so it becomes std-almadar-home:hero.title. One merged catalog per locale can then serve a whole program without two behaviors' keys colliding, and nothing at run time needs to know which behavior an expression came from. The file sits in the util module of the base crate and works on serde_json::Value trees, not the core Value type.

TRANSLATE_OP, DIRECTION_OP and NAMESPACE_SEPARATOR are constants. MessageKeyIssue is an enum with one variant, Invalid, which carries a path and a key. qualify_message_keys walks a mutable JSON value and returns the issues it found. The private walk function matches on the JSON kind. For an array whose first item is the translate operator it takes the second item with get_mut and a binding pattern, key @ Value::String(_), then qualifies it. It then recurses into every child, building a path string as it goes. Mutating the tree in place through &mut avoids copying a whole program.

is_qualified_key checks for a non-empty namespace and key around the separator with split_once. qualify_message_key_value decides what to do with one value: a string starting with an at sign is a binding and passes through, a non-empty string without a colon is rewritten in place with format!, any other string is an Invalid issue, and non-strings are left for the type checker. Match guards on the same Value::String pattern separate the cases.

```mermaid
flowchart LR
A[qualify_message_keys] --> B[walk]
B --> C[qualify_message_key_value]
C --> D[MessageKeyIssue]
```

## Message keys inside config knobs
Lines: 73-242
Config knobs can also hold catalog keys. KeyStep is an enum of Item and Field(String), one step into a value. message_key_paths reads a knob's declared shape: the type MessageKey is the value itself, the type [MessageKey] is each item, and otherwise carried_key_paths looks into the declared items and properties at any depth. definition_key_paths and prepend help build the lists of steps. These use ConfigField and FieldDefinition from the schema module, defined elsewhere.

at_path walks a mutable value along a path of steps and pushes every slot it reaches into an output vector with its path text. Its signature uses a lifetime 'v so the collected mutable references live as long as the borrowed value. each_trait_config_mut visits every config field in the schema, for both inline traits, using Arc::make_mut for copy on write, and referenced traits and import overrides. It takes an impl FnMut closure.

qualify_config_message_keys and unqualify_config_message_keys use each_config_key_slot_mut to qualify, or undo the qualification of, the literal defaults of such knobs. The slot function converts the default to a serde_json value, rewrites the slots, and converts it back. config_message_keys collects every literal key found this way, chaining iterators over trait fields and overrides.

## Key qualification tests and catalog issues
Lines: 243-398
The first test module checks that a literal key gets the behavior name, that params and nested calls are handled, that other operators and plain strings are untouched, and that bindings and computed keys are left for the type checker. Edge cases cover a missing key, an empty key and an already qualified key, which are reported as Invalid with a path such as [0][1].

CatalogIssue is an enum of rule breaks: NoLocales, CatalogInvalid, KeyMissing, KeyUntranslated, ParamMismatch, ParamsNotLiteral, KeyUnused and LocaleUndeclared. Each variant carries only what it needs. The impl gives code, returning an ORB_I18N code string, where ParamMismatch and ParamsNotLiteral share one code through an or-pattern, and message, which builds readable text with format!.

## Collecting calls
Lines: 399-574
The private Call struct records a key, the optional list of param names passed and the optional literal locale. LOCALE_OPTION names the i18n/t option that picks another catalog and is never a placeholder. collect_calls walks the program, finds each translate call whose key starts with this program's namespace prefix, strips the prefix, and reads the third element: no params means an empty list, an object means its keys without the locale option, and anything else is a ParamsNotLiteral issue. A literal locale that is not a binding is recorded. placeholders scans a message for double-brace names with find and slicing, deduplicates and sorts them.

check_catalogs is the checker. It adds calls from knob keys, then requires en among the declared locales, otherwise reporting NoLocales if there are calls. It parses each catalog map into a BTreeMap of messages, reporting catalogs for undeclared locales or with non-string values. It then checks every call: an undeclared literal locale, then per declared locale a missing key, an untranslated key, or a param mismatch comparing sorted placeholder lists, and finally unused catalog keys. At the end retain with a BTreeSet of Debug text removes duplicate issues. BTreeMap and BTreeSet keep the output order stable.

```mermaid
flowchart LR
A[program] --> B[collect_calls]
C[catalogs] --> D[check_catalogs]
B --> D
D --> E[CatalogIssue list]
```

## Catalog and knob tests
Lines: 575-787
The catalog_tests module builds a small program with three calls and catalogs for en and ar. It checks that complete catalogs pass and other namespaces are ignored, and that each kind of issue is reported with its code: key missing from en, untranslated in another locale, an absent catalog file, placeholder mismatch, a locale option that is not a placeholder, an undeclared literal locale, a computed locale that is not checked statically, params that are not an object literal, unused keys, missing locales and locales without en, malformed or undeclared catalogs, and knob keys treated like literals.

A knob_schema helper builds an OrbitalSchema from JSON with MessageKey, [MessageKey] and record-of-list knobs, along with controls that must be untouched such as a plain string knob and a binding. Tests show that qualifying and collecting work together, that unqualifying restores the original text exactly and does nothing for another namespace, and that an already qualified knob value is invalid.

## Render-only checks and text direction
Lines: 788-900
render_only_violations enforces that i18n/t and @locale appear only inside render-ui effects, since the client's I18nProvider holds the active catalog. It walks orbitals, traits, and the transitions, ticks and listens rows, scanning every guard and every effect that is not a render-ui. The private scan function returns early on render-ui, reports translate and direction operator calls and locale reads, and recurses elsewhere. Paths such as orbitals[0].traits[0].stateMachine.transitions[0].effects[0][2] locate each report.

The render_only_tests module checks that inside render-ui is allowed, even nested in a do, and that uses in set effects, direction reads and guards are reported. RTL_LOCALES lists ar, he, fa and ur as a static slice of strings, and locale_direction returns rtl for those and ltr otherwise, with a static string result.

## Locale of a page path
Lines: 901-909
locale_of_path takes a slice of declared locales and a page path and returns an optional locale. It trims leading slashes, splits on slashes and takes the first segment. It looks for a declared locale equal to that segment and, with or_else, falls back to the first declared locale. The result is Option<&'a str> with a lifetime tied to the locales slice, so no string is copied. With no locales it is None.

## Duplicate translation groups
Lines: 910-921
duplicate_translation_locales takes an impl IntoIterator of pairs of a page path and an optional translation group. Taking impl IntoIterator lets callers pass a vector, a slice iterator or a lazy iterator. It returns a vector of group, locale and path lists in first-seen order for each group where one locale has more than one page. Such a group has no single page per language to use as an alternate link.

## How the crate uses this file
Lines: 922-930
The loop skips pages with no group or locale using a let-else pattern, finds an existing entry with iter_mut and find, and either appends the path or starts a new entry. A final retain keeps only entries with more than one path.

Lowering and validation call the qualification and catalog checks, the validator uses render_only_violations and the duplicate translation check, and page generation uses locale_of_path and locale_direction. These callers live in other crates.
