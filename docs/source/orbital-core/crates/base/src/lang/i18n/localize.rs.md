## What this file is for
Lines: 1-28
This file is the forward direction of the i18n module: English to native. The lang module goes native to English so that a program written in Arabic or Slovenian compiles. This module takes the canonical English word and returns the spelling in a target language. It is what the orb i18n translate command and the lolo formatter's language mode are built on.

The central idea is the round-trip guard, explained in the module comment. Two English words can share one native spelling across different sections. Arabic has no letter case, so the event keyword and the Event shape are the same word. The coverage gate's collision rule is per section, so these pass it. The parser resolves such a word in a fixed order, so emitting the wrong one would change what the program says. The guard therefore emits a translation only when canonicalising it returns the same English word, and otherwise keeps the English word, which is always legal because every call site tries English first.

The imports are the cfg-gated std prelude, Lang from the sibling lang module, serde_json's Value for walking documents, and BTreeMap.

```mermaid
flowchart LR
A[English word] --> B[Section lookup]
B --> C[Native word]
C --> D[Canon back]
D -->|same word| E[Emit native]
D -->|different| F[Keep English]
```

## The guard and the generated methods
Lines: 30-95
guarded is a generic function with a lifetime parameter a and an impl Fn parameter. It looks the English word up in a section map with the question mark operator on Option, then calls the passed canonicalisation closure on the native word and returns Some of the native word only when the answer equals Some of the English word. The return type borrows from the section, so the lifetime a ties the result to the map, while the english argument has its own anonymous lifetime. Taking the canonicaliser as a closure means each section can use a different reverse lookup.

localize_fn is a macro_rules macro taking three identifiers: the method name, the definition field and the canon method. It expands to a public method on Lang that calls guarded with a reference to that field and a closure that calls the canon method. The macro is used for keyword, shape, tag, category and capability, which are guarded through canon_any because identifier positions resolve through it, and for type, unit, literal, reserved event and orb key, which each have their own call-site lookup.

localize_head guards the effects section and then the operators section, both through canon_head, matching the parser's order. localize_sigil_or_annotation does the same for the sigils and annotations sections. localize_event_name only translates the reserved lifecycle event, since every other event name belongs to the author.

## Rewriting an orb document
Lines: 97-164
localize_orb_value takes a mutable reference to a serde_json Value and a Lang, and calls localize_walk with in_expression set to false. The walk is the inverse of a function in the translate module, and it follows the same positional rule: object keys, a type value, the leading string of an array that acts as an expression head, and the root of an at-sigil string are translated, and all other strings are untouched.

For an object, std::mem::take empties the map and returns its entries, which are then re-inserted with translated keys. This avoids borrowing the map while mutating it. A string value under the key type is translated only outside an expression, because inside render-ui the same key holds a pattern name, and a value under persistence is translated through the tag table. The code then recurses into the value and inserts it under the new key, falling back to the old key with unwrap_or.

For an array, the first element decides whether it is an expression: if the head localises, it is replaced and the rest of the elements are walked with in_expression set. For a string that starts with an at sign, the root before the first dot is split off, translated, and rejoined with format!. Every other value kind is left alone through the wildcard arm.

```mermaid
stateDiagram-v2
Walk --> Object : map value
Walk --> Array : list value
Walk --> Sigil : at string
Object --> Walk : each value
Array --> Walk : each item
Sigil --> Done : root replaced
```

## Tests
Lines: 166-321
Helpers ar and sl find the Arabic and Slovenian languages with find and expect. The tests check that keywords localise and canonicalise back, and that every localisable word in the types, effects, operators and sigils sections round-trips, which is the guard's contract checked across sections.

Arabic case collisions are pinned down: the event keyword translates but the Event shape and the Entity shape return None, so they stay English, while Slovenian shapes are case-distinct and survive. A pattern name inside an expression, such as icon in a render-ui props object, must not be translated. The comment explains an earlier defect where both walkers applied the types table at both positions, and since the mistake was symmetric the orb round trip still matched, so the tests assert the output text directly. A field type outside an expression is still translated, a plain string list is not mistaken for an expression, and persistence values translate and come back through translate_orb_value. Every field type word the core accepts must be spellable in every language, and a complete orb value round-trips back to the original through both directions.

## How the crate uses this file
Lines: 321-321
The translate module in the same folder is the mirror, and the CLI's i18n translate command and the lolo formatter call localize_orb_value and the localize methods. Those callers are defined in other crates. Inside the crate this file depends on lang for the canonical lookups and on coverage for the rules that make the guard sound.
