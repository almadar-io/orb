## What this file is for
Lines: 1-30
This file holds the UI's own message catalogs for English, Arabic and Slovenian. They are the built-in labels every host paints when a program's own catalog does not carry a key. The module comment says that the web renderer's locale files are byte copies of these, so Rust owns the originals.

Catalog is a type alias for a BTreeMap from string to string. parse takes JSON text, expects an object, drops any key that starts with a dollar sign, which marks metadata, and keeps only string values, collecting a catalog. The filter and filter_map adapters chain, and expect messages say that a broken built-in catalog is a build defect.

catalogs returns a static reference to a map from a language code to its catalog. A function-local OnceLock builds it on first use from three files embedded at compile time with include_str!.

```mermaid
flowchart LR
A[en ar sl json] --> B[parse]
B --> C[catalogs]
C --> D[ui_message]
D --> E[interpolate]
```

## Lookup and interpolation
Lines: 31-48
ui_message takes a locale and a key and returns an owned String. It looks the locale up, then the key in that catalog with and_then, falls back to the English catalog with or_else, clones the found string, and as a last resort returns the key itself with unwrap_or_else. The chain on Option is a fallback order: the locale, then English, then the key. The index all["en"] panics if English were missing, which cannot happen because the map is built with it.

interpolate replaces every placeholder written as double braces around a name. It folds over the slice of name and value pairs, starting with the message as a String, and for each pair replaces the placeholder text built with format!. The format string uses four braces on each side to produce two literal braces, with the name in the middle. fold threads an accumulator through an iterator, which is the natural fit when each step produces a new string.

## Tests and how the crate uses this file
Lines: 50-84
Two tests cover the module. The first checks the fallback order: English returns Save for common.save, Arabic returns its own text and matches the parsed Arabic file, an unshipped locale such as French falls back to English, and an unknown key returns itself. The second checks that interpolation fills two named slots in a message.

Other parts of the crate, such as the messages module and hosts that paint built-in labels, call ui_message and interpolate. The rest of the callers are defined elsewhere.
