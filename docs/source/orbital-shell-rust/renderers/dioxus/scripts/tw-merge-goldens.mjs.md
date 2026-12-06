## What this script is for
Lines: 1-28
This Node module writes a JSON file of golden test cases for the Rust Tailwind class merger. Each case is an input class string and the output that the web renderer's cn helper produces for it. The Rust tests read tests/fixtures/tw_merge_goldens.json and require the Rust merge to give the same result, which proves parity between the two implementations.

It locates the web renderer, builds a require function rooted there, and loads tailwind-merge and clsx from it. The theme-scale.ts source is read as text and evaluated with new Function after removing the export and as const syntax, exactly like the generator script, giving the scale keys. extendTailwindMerge builds a twMerge with the same extension the web renderer uses, and cn combines clsx and twMerge, as the web cn does. Using the web renderer's own libraries as the oracle makes the goldens authoritative.

```mermaid
flowchart LR
A[theme-scale.ts] --> B[extendTailwindMerge]
B --> C[cn]
C --> D[golden outputs]
```

## Collecting real class strings
Lines: 30-48
walk is a recursive function that lists every file ending in .tsx under a folder, using readdirSync and statSync, and appends to an array passed as a default parameter. The script reads each file from the components and core folders and looks for quoted strings with a regular expression. A string is kept when it has at least two tokens and every token matches a class token pattern and looks like a utility. The results go into a Set, so duplicates vanish, and are sorted into bases. These are the strings the real web components pass to cn.

## Deterministic random generation
Lines: 50-84
The script uses a fixed seed and a linear congruential generator, so the same cases come out on every run. rand updates the seed with a multiplication and addition kept in 32 bits with the unsigned shift, and returns a fraction. pick chooses an array element. An overrides array lists classes likely to conflict with others, covering padding, sizes, text, colors, borders, radius, shadows, layout, variants, arbitrary values and important markers.

The script builds a Set of inputs with an add helper that trims and collapses whitespace. It samples a hundred real strings, combines twelve stems with a sample of overrides, and adds 250 random cases, each a base string followed by one to three random overrides. A fixed seed keeps the generated file stable in version control.

```mermaid
flowchart LR
A[real class strings] --> D[inputs]
B[stems and overrides] --> D
C[random mixes] --> D
E[handwritten edge cases] --> D
```

## Handwritten edge cases and output
Lines: 86-143
The handwritten array lists cases a random mix would miss: empty input, extra whitespace, shorthand against longhand such as padding axes, text size against line height, arbitrary values, variants and their order, important markers in both spellings, negative values, fractions, theme scale names, and many one conflict pairs from areas like flex, grid, overflow, transitions, filters, scroll and containers. Each is added to the set.

Finally the script maps every input to an object with the input and the output of cn, creates the fixtures folder if needed with recursive mkdirSync, writes the list as indented JSON with a trailing newline, and prints the number of goldens and real base strings. The Rust test for the merge table reads this file, and the table itself comes from gen-tw-merge-table.mjs.
