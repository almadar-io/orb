## The PostCSS configuration
Lines: 1-6
This file is the PostCSS configuration of the web renderer package. It default-exports one object with a plugins map. PostCSS reads this file by convention and runs each listed plugin over the stylesheets.

The two plugins are tailwindcss, which expands the Tailwind directives into utility classes using the package's Tailwind config, and autoprefixer, which adds vendor prefixes to CSS rules. Each has an empty options object, so both use defaults. Order in the map is the order they run, so prefixes are added after Tailwind generates the CSS.

```mermaid
flowchart LR
A[Source CSS] --> B[tailwindcss]
B --> C[autoprefixer]
C --> D[Output CSS]
```

## How the crate uses it
Lines: 6-6
Build tools in this package, such as the bundler or the Storybook setup, find this file by name. Nothing imports it directly.
