## What this file is for
Lines: 1-66

This module assembles the language-data bundle that a host without node_modules, such as a browser running the wasm orb clients, hands to the install_language function. It is the TypeScript mirror of the Rust install_language_bundle function. The header says it reads the bundle from the installed core and std packages through their top-level orbLanguage declarations, the same files orb reads natively, never a hardcoded layout. It is Node only because it reads files with node:fs, so it is exported from its own subpath.

The imports are existsSync, readdirSync and readFileSync, dirname, join and resolve, installedPackageDirs and userStoreDir from the behavior-package module, parseVocabularyPack and two types from the i18n index, ThemeDefinition and JsonValue.

InstalledVocabularyPack records the package name, version, the language version it targets and the parsed vocabulary. LanguageBundle has three parts: a core part with versions, the patterns, component mapping, event contracts, services, binding rules, program types and protocols as JsonValue, and a list of themes; a std part with version, language and operators; and a list of installed vocabularies. LanguagePackage is a private interface for a located package with its root, version and its orbLanguage block. LanguageDataError extends Error and sets its name.

```mermaid
flowchart LR
A[readLanguageBundle] --> B[readLanguagePackage]
A --> C[readVocabularyPacks]
A --> D[themes folder]
C --> E[installedPackageDirs]
```

## Locating and reading declared files
Lines: 67-107

findManifest walks upward from a directory with a for loop that has no condition, so it runs until it returns. At each level it checks for node_modules, the package name and its package.json, and returns the path or null when it reaches the root, detected when the parent equals the directory. The comment says it follows the same walk as the Rust find_npm_package.

readLanguagePackage finds a package's manifest, throws a LanguageDataError when the package is missing or when it declares no orbLanguage block or lacks the requested key, and returns the root, version and block. declaredText reads a field of the block and refuses a missing or non-string value, since an array is not a single path. declared joins the package root with a declared path. readJson parses a file with a type assertion to JsonValue.

## Reading vocabulary packs
Lines: 108-154

VocabularyManifest is a small interface for the fields read from a package manifest. readVocabularyPacks follows the same rule as orb: it takes each installed package directory, nearest first with the user store last, and keeps packages whose manifest declares a top-level orbVocabulary, with the nearest copy winning per name through a Set. It throws naming the package when language or vocabulary is missing from the block or the declared file does not exist, and wraps a parse failure through parseVocabularyPack in a LanguageDataError, using instanceof Error to read the message.

Afterward it builds a Map from language code to package and throws when two packs claim one code. The result is sorted by package name. The comment says registration must go through the caller's i18n import, because each subpath is its own bundle.

## Assembling the bundle
Lines: 155-187

readLanguageBundle reads the core and std packages, finds the themes directory declared by core, reads every json file in sorted order as a ThemeDefinition, and throws when there are none. It returns the core part with each declared file read as JSON, the std part with its operators, and the installed vocabularies.

Hosts that run the wasm clients call it from Node tooling to prepare the bundle. The language tables themselves are owned by the declared package files, so this module only reads them.
