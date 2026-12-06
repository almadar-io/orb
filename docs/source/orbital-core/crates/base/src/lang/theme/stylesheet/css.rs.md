## What this file is for
Lines: 1-6
This file writes the CSS text for a theme and for a whole program. It belongs to the stylesheet module of the theme code in the base crate. It imports get_default_tokens from the defaults file, the two token writers generate_tokens_css and generate_tokens_css_dark from the tokens file, and the ThemeDefinition type from the schema module.

## One theme as CSS
Lines: 8-56
generate_theme_css takes a theme definition and returns a String. It makes an empty String, gets the default tokens, and pushes a header comment with push_str and format. The light block is written as a selector data-theme name-light, then the output of generate_tokens_css, then a closing brace. The doubled braces in format strings are how a literal brace is written.

The dark block starts from the light tokens and overlays the dark overrides. The dark variant is found with and_then on the variants map. generate_tokens_css_dark receives the base tokens, the optional dark variant, an indent and the defaults. The ThemeProvider in the UI package sets the data-theme attribute on the document element, so these selectors match it.

```mermaid
flowchart LR
A[ThemeDefinition] --> B[generate_theme_css]
C[get_default_tokens] --> B
B --> D[light block]
B --> E[dark block]
```

## Font imports and files
Lines: 58-102
theme_font_imports collects every distinct typeScale fontImport URL across themes, in base tokens and in each variant, and sorts them. The reason is stated in the comment: an at-import rule must come before every other rule, so it cannot sit inside the per-theme blocks. The variant scales are found with iter, flat_map over the map values and filter_map. The base scale is an Option, and calling iter on an Option gives zero or one items, which is then chained with the variant scales.

theme_font_files does the same for the displayFile, bodyFile and monoFile of each type scale. An array of three Options is turned into an iterator and flatten drops the None values. The result is the list of files a native app bundles instead of downloading. A Vec contains check is used instead of a set, which is acceptable for short lists and keeps first-seen logic simple before the sort.

## Program themes and the program stylesheet
Lines: 104-129
program_themes returns the declared themes, or the installed default preset when none are declared. to_vec copies the slice, and the default branch uses get, cloned, into_iter and collect to turn an Option into a Vec of zero or one item. program_themes_css writes the font imports first, then each theme block. A comment says every host paints this one stylesheet.

These functions are re-exported from the theme module. The compiler writes themes.css with program_themes_css and native shells ask for theme_font_files, as seen in the native bundle file. The token writers are in the tokens file.
