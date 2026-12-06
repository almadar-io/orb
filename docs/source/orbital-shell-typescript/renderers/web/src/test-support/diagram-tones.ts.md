## What this file is for
Lines: 1-1

This test support file provides fixed diagram colors and a helper to turn them into a CSS rule. It has no imports. The first line is a doc comment calling the constant a complete set of diagram tones and series, as an Orb theme declares them on a drawing's scope.

## The scope variables
Lines: 2-19

DIAGRAM_SCOPE_VARS is an exported constant typed as Readonly of Record from string to string, so every key is a custom property name and every value an rgb color string, and the object cannot be modified. The keys cover a surface color, ink, label, axis, grid, guide, fill and highlight tones for diagrams, and eight series colors numbered one to eight. A complete set lets a test render a diagram component with every tone defined.

## The scopeRule helper
Lines: 21-24

scopeRule takes a selector and a vars record and returns a string holding one CSS rule. It turns the record into entries with Object.entries, maps each pair to a declaration of the form key colon value semicolon with a template literal, joins them with spaces, and wraps them in braces after the selector. The doc comment explains why it exists: jsdom computes a custom property only where a rule or inline style declares it, so a test must inject a real rule.

```mermaid
flowchart LR
A[DIAGRAM_SCOPE_VARS] --> B[scopeRule]
C[selector] --> B
B --> D[CSS rule text]
```

Diagram component tests append the returned rule to a style element in the document, then read computed styles from the scope.
