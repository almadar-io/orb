## What this file is for
Lines: 1-27
This file builds the report of orb validate with the json flag. The header says it puts the parse, which this crate owns for .lolo, around the compiler's validate_parsed pipeline, handing source positions over through a SourceLocator. The imports bring helpers from the sibling utils module, the crate's JSON output types and the compiler's report types.

LoloLocator is a tuple struct wrapping a borrowed LoloSourceMap, with an anonymous lifetime. The span function converts a lolo Span to the compiler's SourceSpan, widening the length with u32::from. LoloLocator implements the compiler's SourceLocator trait: locate looks a path up in the source map and reports whether the position is exact, and import_span finds an import's span. This lets the compiler report positions without depending on the lolo crate, an example of a trait as a seam between crates.

```mermaid
classDiagram
SourceLocator <|-- LoloLocator
LoloLocator --> LoloSourceMap : wraps
```

## Source findings
Lines: 28-55
source_findings reports facts that the lowered schema cannot carry. If the content is not .lolo it returns an empty vector, using matches! on detect_syntax. It parses with orbital_lolo::parse_str and returns empty if parsing fails, since the parse error is reported elsewhere. It then emits a Finding when the app header uses legacy loose lines, and another when the header has no description or only blank text, using map_or on an Option. Finding::new takes a code, a path, a message and an optional suggestion.

## Converting between finding and JSON shapes
Lines: 56-126
position, from_json_error, json_error and json_warning convert between the compiler's Finding and Position types and this crate's JSON output types. They are plain field by field moves, using struct literals and moving fields out of the owned argument. The placed method, defined elsewhere on the JSON types, attaches an optional position. A warning has fewer fields than an error, so json_warning drops the guidance fields.

language_data_finding calls ensure_language_ready from the patterns file and turns an error into a finding by way of the detect file's language_data_json_error. The question mark operator on a Result converted with err returns None when everything is fine.

## The report pipeline
Lines: 127-197
findings_report follows a fixed order and never bails on a finding. It returns a refused report if the language data is missing, loads extra patterns and the services registry, builds compiler options from the environment, and checks for a discovery refusal. It reads the file, and a read error becomes a FILE_READ_ERROR finding using struct update syntax with Default. It parses through parse_schema_auto_typed_with_map; on failure it builds a report with the parse errors and adds any program findings, split by severity with a match on FindingSeverity.

On success it decides the schema language, treating any detected language other than en as NonLatin, builds an optional locator from the source map, and calls validate_parsed with a ValidationInput struct. The cast of a locator reference to dyn SourceLocator makes a trait object. Finally the source findings are placed before the compiler's warnings.

```mermaid
flowchart LR
A[findings_report] --> B[language data]
A --> C[parse with map]
C --> D[validate_parsed]
D --> E[Report]
```

## The JSON output and tests
Lines: 198-287
validation_report calls findings_report, converts errors and warnings to JSON types, and fills ValidationJsonOutput. Valid is computed by passes, which takes the counts and the deny warnings flag, and empty lists become None through then_some on a boolean so they are omitted. Stats are mapped across.

The tests cover the legacy header finding, the clean bracket header, a parse failure carrying its span, lint findings still reported on a parse failure with a control for none, and a missing file giving one FILE_READ_ERROR. They write temporary files named with the process id.

The validate command and orb mcp call validation_report, and source_findings and findings_report are used by other commands in the crate.
