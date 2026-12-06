## What this file is for
Lines: 1-34
This script runs a WCAG contrast audit of the text and background color pairs that components actually paint. Every class string that sets both a text color token and a background token, and every hover pair, is measured in every theme mode. Text with no background sits on the page color, so it is measured against the page background, except paired inks such as a foreground meant for its own colored ground, which are skipped there.

The usage line shows two options: a json flag and a minimum ratio. The imports are file functions, path helpers, fileURLToPath, and loadThemeModes and pairContrast from a sibling library. Because an ES module has no dirname, ROOT is computed from import.meta.url. The minimum defaults to 4.5, the WCAG ratio for normal text.

Constants are regular expressions: NOT_COLOR lists words that follow text- but are not colors, such as sizes and alignments, PAIRED_INK matches the background token and foreground tokens, with a negative lookahead excluding muted ones, and STRINGS matches quoted or template strings of at least three characters. PAGE is an object standing for the page background.

## Reading tokens and files
Lines: 29-45
colorToken builds a regular expression from a prefix and matches a class such as text-primary/60, returning the token name and an alpha from the optional slash number, or null for a non-color word. files walks a folder recursively, skipping tests, and keeps tsx files that are not stories.

## Collecting pairs
Lines: 46-81
collectPairs builds a Map keyed by a readable pair name such as text-x on bg-y. The inner add function creates the record when the key is new and pushes the source site. It scans three component folders line by line, skips lines marked with a no-hardcoded-colors lint comment on the line or the one before, and examines each quoted string, splitting it into tokens on whitespace.

From the tokens it collects text colors, background colors, and hover versions by stripping the six characters of the hover prefix. It adds every text and background pair, and when the string paints no real background, it adds each text color against the page, unless it is a paired ink. The hover logic picks hover backgrounds and hover texts, falling back to the base ones, and adds those pairs. The result is the Map's values as an array.

```mermaid
flowchart LR
A[Component files] --> B[String literals]
B --> C[Text and bg tokens]
C --> D[Pair map]
D --> E[Contrast per mode]
```

## Measuring and reporting
Lines: 82-107
The script loads every theme mode from the themes folder. For each pair and each mode it reads the foreground and background colors, using the card foreground variable for foreground text inside a card, as a comment explains. It multiplies each color's alpha by the token alpha, calls pairContrast, and records modes whose ratio is under the minimum, rounded to two decimals with toFixed.

The report sorts by the number of failing modes. With the json flag it prints JSON, otherwise one line per pair with the worst theme and up to three sites, and a final summary. The exit code is 0 only when nothing fails, so the script can gate a build.

## How the crate uses it
Lines: 107-107
It is a package script run on demand or in checks. The theme loading and contrast math live in the theme-colors library file, in this batch, and the themes folder is defined elsewhere.
