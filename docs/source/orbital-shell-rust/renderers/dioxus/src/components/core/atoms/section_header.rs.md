## What this file is for
Lines: 1-22
This file renders the section-header pattern, a title with an optional subtitle, used to open a section of a page. SectionHeaderRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name. The view and registry arguments are not used, so their names begin with an underscore.

## Choosing classes
Lines: 23-43
render reads the align prop with a default of center and the level prop as a number cast to i64 with as. A match on the align string gives the flex alignment and text alignment classes for left, right and the centered default. A match on the integer level gives a text size: level one is the largest, level three is smaller, and anything else gets the middle size. Matching on an integer works the same as on a string, with a wildcard arm covering all other numbers.

The base class is a vertical flex with a gap, plus the alignment, and merge_class_name merges in the className prop.

## The element
Lines: 44-48
The title is read with a default of empty, and the subtitle stays an Option. The rsx macro writes a div with the class and the shared root attributes. Inside it, a div with the heading size, a heading voice class and bold foreground text holds the title, and an if let block adds a second div for the subtitle only when one exists.

```mermaid
flowchart LR
A[props] --> B[align and level]
A --> C[title and subtitle]
B --> D[div]
C --> D
```

The registry, defined elsewhere, holds this renderer under the name section-header.
