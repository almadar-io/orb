# renderers/web/scripts

This folder holds the build, audit and design-system scripts of `@almadar/shell-web`. They are not part of the renderer's runtime. Some run as package checks (contrast, distinctness, safelist and ESM audits), some help the build, and some generate a client design system from an `.orb` schema.

## Where it sits

```mermaid
flowchart LR
  lib[lib/ helpers]
  audits[audit scripts]
  tsup[tsup.config.ts]
  gen[generate-design-system.ts]
  theme[generate-theme-from-schema.ts]
  suggest[suggest-components.ts]
  lib --> audits
  lib --> tsup
  theme --> gen
  suggest --> gen
```

Arrows point from a thing to the code that uses it. The `lib/` helpers feed the audit scripts, and `ensure-use-client` is also imported by the package's `tsup.config.ts` (seen in the source). The design-system generator imports the theme script and the component suggester ([`generate-design-system.ts`](generate-design-system.ts.md)). The folder belongs to the web renderer package, whose source is in [`../src`](../src/index.md). The [crate index](../../../index.md) shows how the renderer fits the shell.

## What it does, in plain terms

Three jobs live here.

1. **Checks.** The contrast audits measure WCAG contrast for theme tokens and for the colour pairs components actually paint. The distinctness audit fails when two themes differ almost only in colour. The safelist audit finds Tailwind classes an app cannot extract from `dist`. The ESM audit loads every built entry under plain Node.
2. **Build help.** [`ensure-use-client.mjs`](lib/ensure-use-client.mjs.md) makes sure built entries start with the `use client` directive.
3. **Design systems.** [`generate-design-system.ts`](generate-design-system.ts.md) turns one `.orb` schema into theme CSS, component suggestions and stubs, a Storybook build and a static export. [`generate.ts`](generate.ts.md) does a similar job from a config file.

## Key concepts

- **Contrast pair.** A text colour token against a background token, measured in every theme mode. The default minimum ratio is 4.5, the WCAG ratio for normal text ([`component-contrast-audit.mjs`](component-contrast-audit.mjs.md)).
- **Distinctness.** Each theme gets a non-colour signature of fonts, radius, border, shadow and more, and two themes must differ on at least `MIN_DIFF` axes ([`theme-distinctness-audit.mjs`](theme-distinctness-audit.mjs.md)).
- **Safelist.** The Tailwind preset's list of classes that a consuming app cannot find by scanning `dist`, such as arbitrary values in brackets ([`audit-tailwind-safelist.ts`](audit-tailwind-safelist.ts.md)).
- **`use client` directive.** The marker that React server component frameworks look for at the top of a built entry ([`lib/ensure-use-client.mjs`](lib/ensure-use-client.mjs.md)).
- **Design system generator.** The pipeline from an `.orb` schema to a client-specific design system ([`generate-design-system.ts`](generate-design-system.ts.md)).
- **Theme modes.** The light and dark blocks parsed from theme CSS, with aliases resolved ([`lib/theme-colors.mjs`](lib/theme-colors.mjs.md)).

## How the code is organised

| Group | Files |
|---|---|
| Package checks | [`theme-contrast-audit.mjs`](theme-contrast-audit.mjs.md), [`component-contrast-audit.mjs`](component-contrast-audit.mjs.md), [`theme-distinctness-audit.mjs`](theme-distinctness-audit.mjs.md), [`audit-tailwind-safelist.ts`](audit-tailwind-safelist.ts.md), [`verify-dist-esm.mjs`](verify-dist-esm.mjs.md) |
| Shared helpers | [`lib/theme-colors.mjs`](lib/theme-colors.mjs.md), [`lib/safelist-entry.mjs`](lib/safelist-entry.mjs.md), [`lib/ensure-use-client.mjs`](lib/ensure-use-client.mjs.md) |
| Design system generation | [`generate-design-system.ts`](generate-design-system.ts.md), [`generate-theme-from-schema.ts`](generate-theme-from-schema.ts.md), [`suggest-components.ts`](suggest-components.ts.md), [`generate.ts`](generate.ts.md), [`types.ts`](types.ts.md) |
| Static export | [`export-static.js`](export-static.js.md) packages a Storybook build into a client-ready export. |
| One-off maintenance | [`strip-base-tokens-from-themes.mjs`](strip-base-tokens-from-themes.mjs.md) removes typography and density tokens from general themes. |

## Reading order

1. [`theme-contrast-audit.mjs`](theme-contrast-audit.mjs.md), the simplest audit and the clearest view of the helper library.
2. [`lib/theme-colors.mjs`](lib/theme-colors.mjs.md), for the colour math the audits share.
3. [`component-contrast-audit.mjs`](component-contrast-audit.mjs.md), for how painted pairs are found in class strings.
4. [`audit-tailwind-safelist.ts`](audit-tailwind-safelist.ts.md), for why some classes must be listed.
5. [`verify-dist-esm.mjs`](verify-dist-esm.mjs.md), for the native-Node load check.
6. [`generate-design-system.ts`](generate-design-system.ts.md), for the schema-to-design-system pipeline.

## For contributors

**The package scripts run the checks.** The renderer's `package.json` defines `verify:themes` (the two theme audits), `verify:safelist` and `verify:dist-esm`. Run them after touching themes, class names or build output.

**Mind the module kinds.** Files here mix CommonJS ([`export-static.js`](export-static.js.md)), plain ES modules (`.mjs`) and TypeScript run with `tsx`. An ES module has no `__dirname`, so those scripts compute a root from `import.meta.url`.

**Safelist lines come from one helper.** [`lib/safelist-entry.mjs`](lib/safelist-entry.mjs.md) formats a safelist line, using JSON quoting when the class holds a single quote. Reuse it instead of formatting lines by hand.

**Two generators overlap.** [`generate.ts`](generate.ts.md) and [`generate-theme-from-schema.ts`](generate-theme-from-schema.ts.md) hold the same shadow and radius preset tables, so a change to one table needs the same change in the other.
