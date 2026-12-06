## What this file is for
Lines: 1-16
This file renders the simple-grid pattern, a CSS grid that holds child patterns. The doc comment says it mirrors the web SimpleGrid molecule. SimpleGridRenderer is a unit struct with a NAME constant.

## Class lookup functions
Lines: 17-40
gap_class_and_length takes a gap name and returns a tuple of a class and a CSS length, both &'static str. A match handles none, xs, sm, md, lg and xl, with an underscore arm as the default. cols_class matches an i64 column count between 1 and 6 and returns responsive Tailwind class strings, such as one column on small screens and more on wide ones. Matching on integers works like matching on strings: each literal is a pattern. The classes use container query variants, so the grid reacts to the width of its container and not only the window.

```mermaid
flowchart LR
A[gap] --> B[class and length]
C[cols] --> D[cols_class]
B --> E[grid div]
D --> E
```

## Fixed columns or auto fit
Lines: 41-89
render reads the gap, the className and the optional cols, using as_int and filter to ignore zero. The binding fields is an Option<&ValueMap> that is reused for several lookups.

The result is a tuple of class and style built by an if let. With a column count, the class uses cols_class and the style is an empty String. Without one, the grid is auto fit. The minimum child width comes from minChildWidth: a number becomes pixels, a string is used as written, and the default is 250px. The guard Some(value) if value.is_numeric() shows a match arm with a condition. If maxCols is set, the template is a longer minmax expression that keeps each column wide enough for the limit, using the gap length, and otherwise it is a simple repeat auto-fit. The style is a grid-template-columns declaration.

## The tree
Lines: 90-94
child_patterns returns the nested specs and the rsx draws each one with view.render_child. The div spreads shared_root_attrs with the dot dot syntax. The registry maps simple-grid to this renderer, and the helpers are defined in orbital_core and the renderer module.
