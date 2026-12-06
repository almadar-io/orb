## What this file is for
Lines: 1-31

This module holds the shared helpers and constant tables that the ESLint rules in the sibling rules folder import. It is a CommonJS module under strict mode, with the exports gathered at the bottom. Keeping the path predicates and name lists here means every rule agrees on what an organism, a template or a story file is.

Four small predicates come first, each taking a filename and returning the result of a regular expression test. isTemplateFile matches names ending in Template with a tsx or jsx extension. isAtomOrMolecule matches an atoms or molecules directory in the path. isOrganism matches an organisms directory. isStoryFile matches a stories suffix in four extensions. The directory tests include slashes on both sides of the name, so they match whole path segments.

## Element and hook tables
Lines: 32-71

BLOCKED_HTML_ELEMENTS is a Set of raw HTML tag names that should be replaced by shell-web components: div, span, headings, lists, form controls, table parts, img and a. ALLOWED_HTML_ELEMENTS is a Set of tags that are always fine: SVG shapes and gradients, canvas, media elements, iframe and line break tags.

BANNED_TEMPLATE_HOOKS is a Set of hooks that templates must never use. It lists the React built-ins from useState through useInsertionEffect, and also project hooks such as useAssets, useEntityData, useEntityList, useEntityMutations, useUISlots and useUIEvents. WARNED_TEMPLATE_HOOKS holds only useEventBus, which gets a warning instead of an error.

```mermaid
flowchart LR
A[BLOCKED_HTML_ELEMENTS] --> D[no-raw-dom-elements]
B[ALLOWED_HTML_ELEMENTS] --> D
C[BANNED_TEMPLATE_HOOKS] --> E[template-no-hooks]
```

## Generated paths
Lines: 73-90

GENERATED_PATHS is an array of regular expressions for code that is generated and must never be imported: project app folders, the Rust test output folder, and the patterns package source. GENERATED_COMMIT_PATHS is an array of glob style strings for paths that must never be committed. The first is a list of patterns used with test, the second a list of plain strings meant for a different tool, defined elsewhere.

## More predicates
Lines: 92-117

isEntityAwareOrganism first calls isOrganism and then matches a file name from a fixed list: DataTable, List, Table, CardGrid, DetailPanel or MasterDetail. isGameOrganism matches an organisms/game directory.

isServiceFile decides whether a file is source of a service package. It must match packages/almadar-name/src, and it returns false for test, spec and stories extensions, for __tests__ directories and for test directories. Using guard returns that each reject a case, and ending with true, keeps the logic flat.

```mermaid
flowchart LR
A[path] --> B[in package src]
B --> C[not a test or story]
C --> D[service file]
```

## How the rest of the package uses it
Lines: 119-133

The module exports thirteen names through module.exports. The rules require the ones they need with destructuring, for example the organism rules take isOrganism and isStoryFile, the template rules take isTemplateFile, and the service rules take isServiceFile. isEntityAwareOrganism and GENERATED_COMMIT_PATHS are exported here but are not used by any rule in this batch; they may be used by other tooling, defined elsewhere.
