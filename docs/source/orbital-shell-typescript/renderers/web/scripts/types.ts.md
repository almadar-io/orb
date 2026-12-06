## What this file is for
Lines: 1-27
This file holds the types for the design system generator scripts. The header says it describes the input configuration for generating a customised design system that is written into a project folder. The generate script imports its types with import type.

DesignSystemConfig is an exported interface. Its fields are a project name, an output directory, a theme config, an optional list of custom components, an optional component filter and an optional Storybook config. Question marks mark the optional ones, and doc comments describe each.

## The theme types
Lines: 28-101
ThemeConfig has a name used in the data-design-theme attribute, optional display name and metaphor, and a colors object with required primary, secondary, accent, muted, background, foreground and border, many optional companions such as hover and foreground variants, semantic colors, and a custom record of extra named colors. A Record of string to string is an object used as a dictionary.

The shadows field is a union: one of six preset names as string literals, or a full ShadowConfig object. Likewise radius is one of five preset names or a RadiusConfig. A string literal union limits the value to exactly those texts, and the union with an object type lets a caller pick either form. Typography is an optional object of font family and three weights. darkMode is Partial of ThemeConfig indexed by the key colors, a type-level expression meaning an object that may hold any subset of the color fields.

ShadowConfig has four required strings and two optional ones, and RadiusConfig has four sizes.

```mermaid
classDiagram
DesignSystemConfig --> ThemeConfig : theme
ThemeConfig --> ShadowConfig : shadows
ThemeConfig --> RadiusConfig : radius
DesignSystemConfig --> CustomComponentConfig : customComponents
```

## Components, filters and Storybook
Lines: 102-160
CustomComponentConfig describes a component the standard library lacks: a name, description, a category that is a union of atoms, molecules, organisms and templates, a list of props, and optional reasoning, priority, implementation code and stories text. ComponentProp holds a name, type text, description, and optional required and default value fields.

ComponentFilter holds an optional all flag, an optional array of categories, and optional include and exclude lists. The categories element type is an inline union in an array type written with parentheses. StorybookConfig has optional build, includeSource and title fields.

## An example configuration
Lines: 161-283
The only runtime value in the file is WINNING_11_CONFIG, a constant typed as DesignSystemConfig. Because it is annotated, the compiler checks every field against the interfaces. It sets a green garden theme with colors, custom colors for garden and trust levels, the soft-organic shadow preset, the organic radius preset, a dark mode override and five custom components with props, then a Storybook title. Its output directory is a placeholder path. It serves as a worked example of the config shape.

## How the crate uses it
Lines: 283-283
The generate script imports its types to type the loaded config and the helpers. The theme-from-schema and suggest-components scripts declare their own smaller local interfaces instead of importing these.
