## What this file is for
Lines: 1-10
This file holds one function per design axis of a theme. An axis is a group of related tokens: density, type scale, motion, iconography, elevation, geometry, illustration, surface, diagram and scene. Each function reads an optional token record and writes CSS custom properties into the shared CssVars map defined by the parent theme module. They are called from css_vars in the css file, one after another.

The imports bring in many token types from the schema module. The private helper put is the heart of the file: it takes the map, a variable name and an optional string slice, and inserts only when a value is present. Passing Option to the helper is why every axis can say what it has without testing each field by hand.

## Small enum to text helpers
Lines: 12-63
icon_family, size_key, weight, duration_key and easing_key each take a reference to an enum and return a static string slice through a match. Match on an enum must name every variant or the code does not compile, so adding a new variant, for example a new icon family, forces this file to be updated. The return type with the static lifetime says the text is a literal that lives for the whole program, so there is no allocation.

```mermaid
flowchart LR
A[IconFamily] --> B[icon_family]
C[TypeSizeKey] --> D[size_key]
E[MotionEasingKey] --> F[easing_key]
B --> G[put]
D --> G
F --> G
```

## Density and type scale
Lines: 65-181
density starts with let else, which returns early when the option is None. It builds an array of pairs, a variable name and a reference to an Option of String, and loops over them calling put with as_deref, which turns Option of String into Option of str. There is one array for the spacing steps and one for element sizes such as button and input heights and padding.

type_intent is a private helper that writes three variables for a named intent, each pointing at another variable with var. type_scale writes family, file and heading variables from one array. It then loops over the scale entries, which are written as text and line height pairs, and over the intents, calling type_intent for those that are set. An array of tuples holding borrowed values is a compact way to describe a table of names without a macro.

## Motion
Lines: 183-274
motion_intent writes a duration and an easing variable that refer to the duration and easing palettes. motion writes the palettes for durations and easings first, then the intents, then the transform shapes for modal, popover, toast and page entries. The entry block maps an EnterAnimation enum to a keyframe name with match and writes the stagger. The code also writes the busy delay and, when awaiting_skeleton is set, a display value of block or none. Option of bool is read with if let, which means the variable is emitted only when the theme decided one way or the other.

## Smaller axes
Lines: 276-403
iconography maps the family enum and writes stroke width and default size. elevation and geometry use one array of pairs each. illustration only emits a variable when a loading asset exists and is not empty, and wraps it in a url call; it also switches display variables for the mark and icon. surface, diagram and scene are tables too. In diagram, the enum fields such as line cap and marker call as_str on the value; the map on an Option of a Copy value lets the field be used without moving it.

These functions are called only from css_vars in the css file. Their variable names are read by the runtime stylesheets, defined in other files. Tests for them are in the css_vars_tests file.
