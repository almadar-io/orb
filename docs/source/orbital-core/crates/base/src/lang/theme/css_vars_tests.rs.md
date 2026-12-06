## What this file is for
Lines: 1-24
This is the test file for css_vars and the axis functions behind it. Many tests are named after TypeScript test files such as themeTokens.test.ts, which shows the Rust code is held to the same cases as the UI package version. The file imports the json macro, a BTreeMap and from_json_value, and brings in the theme module items with use super glob.

Three helpers keep the tests short. run parses token JSON into ThemeTokens, an optional variant into ThemeVariant, calls css_vars and collects the result into a BTreeMap, which sorts keys so that comparisons do not depend on insertion order. light is run in light mode with no variant. expect builds the expected map from pairs of string slices.

## Legacy maps and empty tokens
Lines: 25-104
The first tests cover the plain maps: colors, radii, spacing, typography and shadows each use their own prefix. Another test shows that empty tokens emit nothing and that only keys that were set appear, checking the key order with an IndexMap keys call. The dark mode tests show that a dark variant layers over base colors, that dark mode uses base radii when the variant omits them, and that light mode ignores the dark variant. The last of these is marked as a control, a case that would pass if the dark logic were wrongly applied everywhere.

```mermaid
flowchart LR
A[json tokens] --> B[run]
C[ThemeMode] --> B
B --> D[css_vars]
D --> E[BTreeMap]
E --> F[assert_eq]
```

## Density, type scale, motion and icons
Lines: 106-247
density_axis checks each of the spacing steps, element sizes and padding variables, and checks that a single set key gives a single variable. type_scale_families_scale_and_intents checks the family variables, the text and leading pair for each scale entry, and that an intent becomes three variables that refer to other variables with var. motion_palettes_and_intents does the same for durations, easings and intents. iconography_every_family_passes_through loops over all six family names, which proves each enum variant maps back to the text that was parsed.

The tests use raw JSON with camel case keys like buttonHeightMd, which then appear as kebab-case variable names, showing the translation from token names to CSS names.

## Elevation, geometry and cascade tests
Lines: 249-328
elevation_and_geometry_axes covers the card, popover, dialog and toast elevations and the radius and border variables. dark_cascade_per_axis_and_unset_axes shows that in dark mode each axis picks the variant if the variant has that axis and the base otherwise. combined_axis_fixture sets many axes at once and compares the whole map, which catches a variable that is emitted twice or under a wrong name.

## Range axes, surfaces and motion shapes
Lines: 330-454
range_axes covers heading variables, corner shapes, border styles, interactive elevation and surface images. dark_surface_replaces_base_and_absent_dark_surface_falls_back shows that a dark surface replaces the base one as a whole, while an empty dark variant falls back to the base. The control test shows that a theme with no range axes emits no corner, border style or surface variable, and that an empty string still passes through as a value. motion_shapes_entry_busy_delay_and_skeleton checks transform shapes, the default entry keyframe names, the stagger, the busy delay and the skeleton display values true and false.

## Diagram, scene, band and illustration axes
Lines: 456-597
diagram_scene_and_canvas_ground checks every diagram variable, every scene variable and the surface diagram value. dark_variant_replaces_the_whole_drawing_axis shows that a dark diagram axis replaces the base axis entirely, so a key such as the normal stroke disappears. series_and_diagram_colors_ride_the_colors_map shows that extra colors use the ordinary color prefix. surface_band_axes checks the edge, texture, accent and scrim variables. illustration_loading_artwork checks that a loading asset becomes a url value plus two display variables, and that a theme with no asset emits none of them.

The file is compiled only for tests. It covers css_vars in the css file and the functions in css_axes, both of which are in the same theme module.
