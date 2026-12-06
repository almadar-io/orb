## What this file is for
Lines: 1-26

This is the configuration module of the pattern-sync tool, which generates the pattern registry from the shell-web components. It holds path constants, naming overrides, category rules and exclusion lists. It imports the path module as a namespace, the Node file system module, and fileURLToPath.

SOURCE_ROOT is computed with realpathSync of a path resolved six levels up from this file's directory. In an ES module there is no dirname variable, so the code derives it from import.meta.url using fileURLToPath. The function resolveRepoRoot takes an optional requested root, defaults to SOURCE_ROOT with the nullish coalescing operator, resolves symlinks, and throws an Error if the result differs from SOURCE_ROOT. The comment explains the purpose: because the tool writes generated files, a stale ALMADAR_ROOT from another worktree must be an error. REPO_ROOT is the result of calling it with the ALMADAR_ROOT environment variable.

## Path constants
Lines: 28-51

Several exported constants are built from REPO_ROOT with path.join. DESIGN_SYSTEM_DIR is the src folder of the shell-web renderer pack. SHELL_WEB_IMPORT_BASE is the string prefix for registry import paths, with the comment explaining that core atoms and other tiers differ in their path shape. CORE_SRC_DIR is the core source folder, COMPONENTS_DIR and CLIENTS_DIR are under the design system, and PATTERNS_DIR is the core patterns folder.

```mermaid
flowchart LR
A[SOURCE_ROOT] --> B[REPO_ROOT]
B --> C[DESIGN_SYSTEM_DIR]
B --> D[CORE_SRC_DIR]
B --> E[PATTERNS_DIR]
C --> F[COMPONENTS_DIR]
```

## Name overrides and category inference
Lines: 53-205

PATTERN_NAME_OVERRIDES is a Record from string to string mapping component names to established pattern names, such as DetailPanel to detail-panel, Toast to notification, ButtonGroup to form-actions, and VStack to vstack. Comments record why some components are not listed.

inferCategory takes a component name, a level and an optional existing category and returns a category string. It first keeps an existing category unless a game-like name was wrongly marked form. Then it returns template for the templates level. After that it runs a chain of substring checks on the lower-case name. Game words are tested before form because platformer contains form, as a comment notes. The checks proceed through form, display, header, navigation, layout, container, state, filter and debug. If nothing matches it falls back by level: atoms and molecules give component, anything else gives display. Order of checks is the logic here, since the first match wins.

## Level size and naming
Lines: 207-248

inferTypicalSize is a switch over the level string returning small, medium, large or full, with medium as the default. toPatternName first looks in the overrides table. Otherwise it converts PascalCase to kebab case with chained replace calls. One regular expression inserts a hyphen between a lowercase letter and a capital or digit, a second splits an acronym from the word after it, then it lower-cases and collapses repeated hyphens. The doc comment shows that GameCanvas2D becomes game-canvas-2d and APIGateway becomes api-gateway.

```mermaid
flowchart LR
A[component name] --> B[override table]
B -->|miss| C[regex to kebab case]
B -->|hit| D[pattern name]
C --> D
```

## Aliases, exclusions and platform types
Lines: 250-310

PATTERN_ALIASES is a Record that maps form-section to form, since both render the same component at runtime. A comment records that heading and text aliases were removed in favor of typography.

EXCLUDE_FILES is a Set of file names the scan skips: index files, onboarding chrome, inspector and picker components and editor sub-components, each with a comment explaining why it must not become a pattern. EXCLUDE_PATTERNS is an array of file suffixes to skip: stories, tests and declaration files.

PLATFORM_TYPES is a Readonly Record whose values hold a readonly array of registry kinds and a reason string. It lists five platform types the extractor accepts by exact name: Error, File, ErrorInfo and two React event types, all of which are callback arguments that never cross into .lolo. The Readonly wrappers stop code from changing the table.

## How the rest of the tool uses it
Lines: 310-311

The other source files in this folder, such as the parser and the generator, import these constants and functions, as the test files in this batch do for PATTERNS_DIR and resolveRepoRoot. Their definitions are elsewhere.
