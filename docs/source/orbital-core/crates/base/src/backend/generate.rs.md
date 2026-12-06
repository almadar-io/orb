## What this file is for
Lines: 1-62
This file holds the shared code generation types used by compiler backends. The module comment says it lives in orbital-core so shell crates can implement Backend without depending on the compiler. That follows the layering of the project, where shells read language data through core.

The attribute cfg(not(feature = "std")) pulls in the std prelude when the std feature is off, which lets the crate be built in a configuration where std items come in explicitly. It imports OirModule from the crate's own ir types.

UNSUPPORTED_OPERATOR_MARKER is a public constant string, a marker embedded in generated source when a shell has no real implementation of an operator. The comment says each shell wraps it in its own comment syntax, and the compiler's pre-write scan fails on any of them. unsupported_operator_marker builds the full text for one operator with format!, using an inline named argument inside the braces.

GeneratedFile is a struct with a path and content, both owned Strings, deriving Debug, Clone, PartialEq and the serde Serialize and Deserialize traits. Its new function accepts impl Into<String> for both fields. GeneratedOutput holds a Vec of files and a Vec of warnings and derives Default, so an empty output is made with Default::default.

```mermaid
classDiagram
GeneratedOutput --> GeneratedFile : files
Backend --> GeneratedOutput : generate
Backend --> ShellMode : mode
```

## Shell mode and the Backend trait
Lines: 63-86
ShellMode is a Copy enum for mixed-language compilation with the variants Full, Client and Server. It derives Default and marks Full with the default attribute, so the enum's default value is stated in the type. serde's rename_all lowercase makes the JSON values full, client and server.

Backend is the trait each shell implements. It requires Send and Sync, so a backend can be shared between threads. The required methods are generate, which takes a borrowed OirModule and returns a GeneratedOutput, and name, which returns a static string. generate_with_mode has a default body that ignores the mode, written as _mode, and calls generate, so a shell only overrides it when it cares about client and server splits.

supports_browser_stored_entities is another default method that returns false. The comment says a backend that does not support browser-stored entities is refused a program declaring one, with the error code ORB_SHELL_LOCAL_ENTITY_UNSUPPORTED. Where that refusal is made is defined outside this file.

## Locale alternates
Lines: 87-130
locale_alternates computes the hreflang alternates for a page: the public indexable routes of the page's translation group across the app's locales, in locale order. It returns an Option of Vec of LocaleAlternate, and None for several cases listed in the comment, such as a page that is not indexable, a group with fewer than two locales, or a locale that holds the page twice.

Inside, it brings types from the schema module with a function-local use. Two closures do the grouping. indexable checks that a page's access is public and its indexing is not Noindex. group returns the page's translationOf or else its sourcePage, using Option's or_else with a clone.

The function gets the group key with the question mark operator on an Option, which returns None early. It then loops over pages in the same group that are indexable, finds each one's locale with locale_of_path, and returns None if a locale appears twice. by_locale is a Vec of pairs of borrowed strings, so no text is copied until the end. It sorts by the position of the locale in the module's locale list with sort_by_key, and finally maps the pairs into owned LocaleAlternate values.

```mermaid
flowchart LR
A[locale alternates] --> B[indexable]
A --> C[group key]
A --> D[locale of path]
A --> E[sort by locale]
```

How the rest of the crate uses this file is defined elsewhere, but the comments show the roles: shell crates implement Backend and return GeneratedOutput, the compiler scans outputs for the unsupported marker, and page rendering code calls locale_alternates for alternate links.
