## What this file is for
Lines: 1-31
This is the core locale loader for the UI package. It exports the message maps for English, Arabic and Slovenian and a helper to merge project messages on top. It imports the three JSON catalogs, each of which carries metadata keys that start with a dollar sign.

SupportedLocale is a union of en, ar and sl. LocaleMeta is an interface of a locale code and a direction of ltr or rtl. coreMessages is a Record keyed by SupportedLocale, so the compiler requires all three entries; each is the catalog passed through stripMeta. Calling stripMeta before its definition works because function declarations are hoisted. localeMeta records each locale's direction, with Arabic as rtl.

```mermaid
flowchart LR
A[en ar sl json] --> B[stripMeta]
B --> C[coreMessages]
D[localeMeta] --> E[core index]
```

## Merging
Lines: 33-54
mergeMessages takes a locale and project messages and returns a new object that spreads the core messages first and the stripped project messages second, so project keys win. stripMeta loops over Object.entries, skips keys starting with a dollar sign and copies only string values, which removes the object valued metadata and also extends keys.

The useTranslate hook has its own copy of this strip step for its catalogs, and the core index re-exports this module, so apps import coreMessages, localeMeta and mergeMessages from the package root.
