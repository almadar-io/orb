## What this file is for
Lines: 1-81
This is the config-driven design system generator script, run with tsx. It reads a config file from a project folder and writes a customised design system into that project. The usage comment shows the command with a config path.

It imports fs, path and execSync, and the types DesignSystemConfig, ThemeConfig, CustomComponentConfig, ShadowConfig and RadiusConfig from a sibling types file with import type, so they are erased at build time. Constants name the source folders for components, themes, lib, hooks, contexts and clients, all resolved from the script's __dirname. SHADOW_PRESETS and RADIUS_PRESETS are Record tables of named shadow and radius sets, the same values as in the theme-from-schema script, so the file holds its own copy.

## The generate function
Lines: 82-227
generate is an async function that returns Promise of void. It resolves the config path, throws if it is missing, and loads the config with a dynamic import, which returns a promise of a module. It takes the default export or the module itself with the or operator. The output folder is resolved relative to the config file, removed recursively if it exists, and created again, so each run starts clean.

The body is a numbered sequence of steps, each printed. It copies base components with an optional filter, copies lib, hooks and contexts when they exist, copies two base theme files and writes a generated theme and a theme index, copies client-specific code for the project name if it exists, generates custom components when the config lists any, writes index.css and package.json, copies config files, generates the Storybook config unless the config sets build to false, and writes a manifest. The check config.storybook?.build !== false uses optional chaining so a missing storybook section means build.

```mermaid
flowchart LR
A[Config file] --> B[generate]
B --> C[Copy components]
B --> D[Generate theme]
B --> E[Custom components]
B --> F[Config files]
B --> G[Manifest]
```

## Copying with filters
Lines: 228-268
copyDirectory copies a folder recursively. It creates the destination, reads entries with withFileTypes, so each entry knows whether it is a directory, and for directories applies the category filter by name before recursing. For files it takes the base name without extension as the component name, skips it if it is in the exclude list, and skips it if an include list exists and does not hold it. The optional filter type is borrowed from the config type with an indexed access type, DesignSystemConfig of includeComponents, so the two cannot drift.

## Theme and CSS generation
Lines: 269-443
generateThemeCSS accepts a ThemeConfig and resolves shadows and radius either from a preset name, when the field is a string, or from the inline object, using typeof to narrow a string or object union. It destructures the colors and builds a template literal of CSS custom properties scoped by a data-design-theme selector. Optional colors fall back with the or operator, to a brightness-adjusted color, a constant, or another color.

It then appends custom colors by looping over Object.entries, and a dark mode rule by turning each camel case key into a hyphenated CSS variable with a regular expression replace and lowercase. generateThemeIndex and generateIndexCSS return small CSS files as text: imports of the theme files, the three Tailwind directives and base styles using the variables.

## Custom components and stories
Lines: 444-621
generateCustomComponents groups components by category in a Record and, for each, creates a custom folder. If the client has its own implementation file, it writes a re-export file and writes a story only when the client has none, to avoid duplicate stories; otherwise it writes a stub component and a story. It then writes an index file for each category and a main custom-components file, using map and join over export lines.

generateReexportCode, generateComponentCode and generateStoryCode return source text for TypeScript React files. The stub builds a props interface from the config's prop list, marking optional props with a question mark, and renders a placeholder div. The story text uses Storybook's Meta and StoryObj types.

## Project files, Storybook config and manifest
Lines: 622-813
generatePackageJson returns a plain object with scripts and pinned dependency ranges, serialised later with JSON.stringify. copyConfigFiles writes tailwind, postcss, tsconfig and vite configs as fixed text or objects. generateStorybookConfig creates the Storybook folder and writes main and preview files, inserting the theme name into the theme switcher. generateManifest maps the custom components to name, category and priority. adjustBrightness is the same channel arithmetic used in the theme script, shifting each of the three color channels and clamping.

```mermaid
flowchart LR
A[config theme] --> B[generateThemeCSS]
B --> C[themes folder]
A --> D[generateStorybookConfig]
A --> E[generateManifest]
```

## The command line and how the crate uses it
Lines: 814-836
At the bottom, top-level code reads the config flag from process.argv, prints usage and exits with status 1 when it is missing, and calls generate, attaching a catch that prints the message and exits with status 1. Unlike the other generator scripts it has no guard for being imported, so importing it runs it.

Other files import only the types file, defined elsewhere in this batch. The script is run by the package's generate script and reads the components, themes and clients folders defined outside this file.
