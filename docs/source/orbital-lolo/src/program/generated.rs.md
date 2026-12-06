## What this file is for
Lines: 1-51

This file is the generated-file view behind the orb emit command for the ts and py shells. It selects which generated files to show, renders them in a chosen format, and maps each file back to the program node it stands for. It sits under the program module and imports NodeKind from orb_json and GeneratedFile and some string helpers from orbital_core_base.

Four enums describe the options. CodeTarget is Ts or Py. Format has four variants, and the attribute default on Stream makes it the value returned by Default. Section names what to select: All, or all or one named entity, trait, page or service. This enum carries data, so variants such as Entity hold a String. Only lists the kinds a caller can narrow to. Enums that carry data are Rust's sum types: a value is exactly one variant at a time.

The helper is_name checks that a string starts with a letter or underscore and continues with letters, digits, underscores or hyphens. It uses the matches macro with a guard and the all iterator method.

## Parsing selectors
Lines: 53-80

Section::parse turns text such as traits.Foo into a Section. It trims the input, returns All for an empty string, splits on dots, and drops a leading orbitals[i] segment. It then matches on a tuple of the first segment and the optional name. Match arms can use or patterns, such as entities or entity, and if guards that call is_name. An unknown form returns an Err carrying a message that lists the accepted forms. The error type is a plain String, which keeps the function simple.

## Matching files
Lines: 82-182

Section::matches takes a file and a target and answers whether the file belongs to the section. It matches on the pair of section and target, with one arm for each combination, and the compiler requires every combination to be covered. The conditions depend on the layout of the shells: TypeScript entity files sit under packages/shared, Python ones under entities, and traits are found by path pieces or, for entities, by an interface or class line in the content. Names are turned into kebab or snake case with helpers imported from orbital_core_base. Pages exist only for TypeScript, so the Python page arm is false.

Only::parse_list splits on commas, lowercases each token, and maps it to a variant, accepting singular and plural spellings. It collects an iterator of Results into one Result of a vector, which stops at the first error. Only::matches takes self by value, which is fine because Only is Copy.

```mermaid
flowchart LR
A[Section parse] --> C[Section]
B[Only parse_list] --> D[Only list]
C --> E[select]
D --> E
```

## Select and render
Lines: 184-246

select takes a slice of files, a section, an optional slice of Only kinds and a target, and returns a vector of references to the files. The lifetime parameter a ties the returned references to the input slice, so they cannot outlive it. The Option method is_none_or lets the second filter pass everything when no only list was given.

with_newline appends text and a trailing newline if one is missing. render takes a slice of file references and a format. The Stream format prints a header line then the file, Markdown wraps each file in a fenced block labelled by language, Json collects a map from path to content and pretty prints it, and Raw writes only the contents. Only the Json arm can fail, and its question mark returns the serde error.

## Anchoring files to nodes
Lines: 248-331

between, first_ident_after and snake_to_pascal are private string helpers. between cuts out the name between a path prefix and one of several suffixes, using find_map and the question mark on Option. first_ident_after reads the identifier that follows a marker in content.

anchor works the other way around from select: given a file and target, it returns the NodeKind and name that file stands for, or None for shared scaffolding. For Ts it checks hook files, view components, server routes, client feature folders, and shared interface declarations in turn. For Py it checks the traits and routes folders and scans entities/__init__.py for classes that use BaseModel and are not State or Event types.

```mermaid
sequenceDiagram
Caller->>anchor: file and target
anchor->>between: path pieces
anchor->>first_ident_after: content marker
anchor-->>Caller: NodeKind and name
```

## Tests and use
Lines: 333-424

The tests build three sample files and check selection by section and by only list, the error cases, anchors for each layout, and that the four formats render differently. The CLI code that calls these functions is defined elsewhere.
