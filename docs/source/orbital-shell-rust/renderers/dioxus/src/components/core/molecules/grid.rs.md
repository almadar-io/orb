## What this file is for
Lines: 1-17
This file renders the grid pattern for the Dioxus renderer: a CSS grid container whose columns, gaps, alignment and flow come from props. It mirrors the web Grid molecule. GridRenderer is a unit struct with an associated constant NAME. The imports include style_with_props from the crate's styles module and child_patterns from orbital_core.

## Column helpers
Lines: 19-46
cols_token turns a value into a column token: the string none, or an integer from one to twelve. as_int returns an Option, filter keeps it only if the closure says true, and map turns it into a String. A range written as 1..=12 includes both ends and has a contains method.

cols_class builds the class string. When cols is an object, it loops over a fixed array of pairs of key and class prefix, for base and the breakpoints sm, md, lg and xl, and adds a class like md:grid-cols-3 for each token it finds. Otherwise a single value gives one class. Returning Option means a bad value produces no class instead of a guess.

```mermaid
flowchart LR
A[cols value] --> B[cols_token]
B --> C[prefix by breakpoint]
C --> D[grid-cols classes]
```

## Gap and table lookups
Lines: 48-67
gap_step maps a gap name to a spacing step and returns Option of a static string, so an unknown name gives None. mapped reads a string prop, with a question mark that returns None when the prop is missing, and finds its class in a table of pairs.

## Building the class and style
Lines: 69-152
render reads cols, with a default of one column when the prop is absent. A row gap sets only the vertical gap, a column gap sets only the horizontal gap, and the general gap applies when neither is given. The code adds alignment, justification and flow classes with mapped.

The parts go into a Vec that starts with grid. Vec::extend accepts an Option because Option implements IntoIterator, so extend adds the class when there is one and nothing when there is none. The parts are filtered for empty strings and joined with spaces. A rows count becomes an inline style with repeat and minmax, produced by a match with a guard. style_with_props merges it with the style prop.

## Output and use
Lines: 153-158
The children come from child_patterns, each drawn with view.render_child inside a div that carries the class, the style and the shared root attributes. The registry module registers GridRenderer under grid. The feature-grid renderer and other patterns build grid specs by name instead of writing the layout again.

```mermaid
sequenceDiagram
participant R as Registry
participant G as GridRenderer
participant V as view
R->>G: render props
G->>V: render_child for each child
V-->>G: Element
```
