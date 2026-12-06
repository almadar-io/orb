## What this file is for
Lines: 1-25
This file is the native to English direction for orb JSON documents. It takes a document written with native-language keys, heads, types and sigils and rewrites it into canonical English. It touches only four positions that the orb schema gives grammatical meaning to and never a user's entity name, label or free text. The localize module is its mirror.

The imports are the crate's from_json_str, the cfg-gated std prelude, the sibling lang module with both the module itself and its Lang type, and serde_json's Value.

translate_orb_value is the public entry. It takes a mutable reference to a Value and a reference to a Lang, and starts a walk with in_expression set to false. The doc comment lists the four rewrites: every object key through canon_orb_key, the string value of a type key through canon_type, the first element of an array when it is a string through canon_head, and the root of any string starting with an at sign through canon_sigil.

```mermaid
flowchart LR
A[Native orb JSON] --> B[translate_orb_value]
B --> C[walk]
C --> D[English orb JSON]
```

## The walk
Lines: 27-98
walk takes the value by mutable reference, so the document is rewritten in place. A match on the value kind has arms for object, array and string, and a wildcard for everything else.

For an object, std::mem::take moves the entries out and leaves an empty map, then each entry is walked and inserted back under its canonical key. The key is canonicalised with canon_orb_key, falling back to the original through unwrap_or. A string value under the key type is translated with canon_type only when not inside an expression, since in a render-ui props object the same key names a pattern and a pattern name is opaque. A value under persistence is translated through canon_tag. The doc comment explains why position matters: one of 279 pattern names, icon, collides with a field-type word, and the same defect existed in both directions so the round-trip gate could not see it. A symmetric error is invisible to a symmetric check.

For an array, the first element is tried as a head with canon_head. Only an array whose head resolves is an expression, so a plain value list is left alone. The head is replaced with the canonical word, and the remaining items are walked with the expression flag set. For a string starting with an at sign, split_once on a dot separates the root from the tail, the root goes through canon_sigil, and the result is rebuilt with format!.

```mermaid
stateDiagram-v2
Value --> Object : keys and type
Value --> Array : head check
Value --> String : at sigil
Object --> Value : walk children
Array --> Value : walk items
```

## Detecting the language
Lines: 100-117
detect_and_translate takes JSON text and returns a Result with a pair: the pretty-printed English text and an Option of a static Lang reference. It parses the text with from_json_str, and if the root is an object it asks for_orb_top_level_keys which language, if any, the top-level keys identify. A non-English language triggers translate_orb_value. The result is printed with serde_json::to_string_pretty. The question mark operator propagates the serde_json error type from both the parse and the print.

The return value of None means the document was already English or the language could not be detected, which is the same case from the caller's view.

## Test and how the crate uses this file
Lines: 119-185
The one test builds an Arabic rendering of a small orb value from the baked tables, by using native words as keys in a json! literal, translates it back and asserts that the original English value is recovered. A comment says some Arabic entries were still empty pending a translation wave, so the test checks that six required entries exist, prints a skip message with eprintln and returns early if any is missing. It then compares the result with the expected English object using assert_eq on two Values.

Elsewhere, the CLI's orb translate and i18n commands call detect_and_translate and translate_orb_value. The localize module's tests call translate_orb_value to check the round trip. Those callers are in other files.
