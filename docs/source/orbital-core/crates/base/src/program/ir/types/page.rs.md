## What this file is for
Lines: 1-57

This file defines the page half of the IR: pages, their sections and patterns, and the bindings that tie a page to traits and entities. It is a child of the types module and imports the parent with a glob, so serde, OirObject and OirValue come along.

OirPage is a struct with serde rename_all camelCase. It holds a name, an optional durable id, a path, an optional label, and optional modifiers for title, description, access, indexing, share image, and translation grouping. Two flags, is_initial and is_not_found, mark the starting page and the fallback page, and are skipped on the wire when false. Then come an optional layout and view type, and lists of sections, trait bindings, entity bindings and navigation items. The default attribute lets a missing list read as empty.

```mermaid
flowchart LR
A[OirPage] --> B[OirSection]
A --> C[OirTraitBinding]
A --> D[OirEntityBinding]
A --> E[OirNavigation]
B --> F[OirPattern]
```

## Constructors and initial_of
Lines: 59-130

OirPage::new takes impl Into of String for the name and path, so callers can pass string slices or owned strings, and sets everything else to empty. find_section searches the sections by id with a closure.

initial_of is a free generic function. It takes a slice of T and a closure bound by impl Fn from a reference to T to bool, and returns an Option of a reference into the slice. It finds the first item marked initial, else the first one. The generic parameter lets one rule serve pages of different types, and OirModule::initial_page calls it.

OirViewType is an enum with Dashboard, List, Detail, Create, Edit and Custom carrying a string. It serializes in lowercase. OirSection holds an id, a pattern, a list of events and an optional position, with a new constructor.

## Patterns, events and bindings
Lines: 132-226

OirPattern has a pattern_type string, such as entity-table, and a config of type OirObject. with_config is a builder method that takes self by value, inserts a key and value, and returns self, which allows chained calls. OirSectionEvent pairs a trigger with an OirExpr action, defined in the expression module.

OirTraitBinding names a trait with an optional id twin and optional config. OirEntityBinding names an entity with an optional id twin, alias and filter expression. OirNavigation is a plain label, path and optional icon. Every struct derives Debug, Clone, Serialize and Deserialize, and each of the binding structs has a new constructor.

How the crate uses it: OirModule holds a Vec of OirPage and exposes lookups by name and path. The pretty printer prints a page's traits and sections. The module file re-exports every type here.
