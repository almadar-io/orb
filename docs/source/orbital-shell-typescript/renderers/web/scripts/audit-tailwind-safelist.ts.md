## What this file is for
Lines: 1-42
This is a script, run with tsx, that audits the Tailwind safelist of the web renderer. The header explains why it exists: consuming apps cannot extract certain classes from the compiled dist files, so classes with arbitrary values in brackets, opacity modifiers on semantic colors, responsive prefixes on dynamic values and state prefixes on CSS variables must be listed in the preset's safelist. Plain utilities like flex or p-4 are fine because the app's Tailwind config scans dist.

The script imports file functions, createRequire, path helpers and a safelistEntryLine helper from a sibling library file. Because it is an ES module and the preset and compiler are CommonJS, it calls createRequire to load them with require, casting the results to typed shapes with as. Constants hold the root, the preset path and the folders to scan.

## The patterns
Lines: 43-102
Three regular expressions find candidates. ARBITRARY_RE matches classes with a bracketed value and requires a hyphen before the bracket, so JavaScript array access is not matched, and a negative lookahead rejects variants that end in a colon. OPACITY_RE matches a list of utility prefixes with a semantic color name and a slash and number. CSS_VAR_RE matches classes holding a CSS variable. The g flag on each lets matchAll walk every match.

getAllFiles recurses through a folder with readdirSync and statSync, skipping node_modules, dist and Storybook folders, and keeps files ending in the given extension or .ts. A try and catch with no error binding ignores a missing folder. extractSafelistCandidates builds a Set from the three patterns, using a Set so duplicates collapse.

## Comparing against the safelist
Lines: 103-167
getCurrentSafelist filters the loaded preset safelist to its string entries with a type guard in the filter callback, entry is string, which narrows the array's type. The comment says parts of the safelist are generated, so the loaded value is used rather than the source text.

The main body is top-level code. It reads the fix flag from the command line, prints a header, and scans every file in every folder, skipping story, test and spec files, building a Map from each class to the Set of files using it. It then splits candidates into already safelisted and missing. A needsSafelist function keeps only classes that contain a bracket, a slash or a var call, and the others are counted as standard utilities.

```mermaid
flowchart LR
A[Source files] --> B[extract candidates]
B --> C[Compare to safelist]
C --> D[Missing]
C --> E[Dead]
D --> F[Report or fix]
```

## Dead classes and the report
Lines: 168-205
For every safelist entry and every missing class, the script awaits compileTailwindClasses, a top-level await, and treats an empty CSS result as a dead class: one Tailwind generates no rules for, such as an arbitrary justify-content in Tailwind 3. It prints each dead class with its source files and exits with status 1, because such a class paints nothing whether or not it is safelisted.

Otherwise it prints counts and, if nothing is missing, exits with success. It sorts the missing classes with localeCompare and prints each one with up to three files and a count of the rest.

## The fix mode
Lines: 206-235
With the fix flag, the script reads the preset text, finds the closing bracket of the safelist array by searching for the array end after the safelist key, and inserts a dated comment and one line per missing class made by safelistEntryLine, using string slicing. This is a text edit of the source file, not a parse, so it depends on the preset keeping that layout. Without the flag, it tells the user to rerun with fix and exits with status 1, so a continuous integration run fails when a component ships a class Tailwind would silently drop. The comment cites the Gantt bar defect, where bars were invisible.

```mermaid
sequenceDiagram
Script->>Preset: load safelist
Script->>Source: scan components
Script->>Tailwind: compile each class
Script->>Preset: append missing
```

## How the crate uses it
Lines: 235-235
It is a standalone package script, run by the package's scripts and checks. It reads the preset and the compile helper, both defined elsewhere in the package, and writes the preset only in fix mode.
