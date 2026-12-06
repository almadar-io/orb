## What this file is for
Lines: 1-62
This is the parse phase of the compiler. It reads a schema file and turns it into an OrbitalSchema. It is the first step of the phases module and does no validation, only reading and deserializing.

ParseError is an enum deriving Debug and the thiserror Error trait. Each variant has an error attribute holding its message. FileRead wraps std::io::Error and JsonParse wraps serde_json::Error, both with the from attribute, which generates a From impl so the question mark operator converts those errors automatically. UnsupportedFormat and SourceLowering hold strings.

parse_file takes `impl AsRef<Path>`, a generic argument that accepts a string, a PathBuf or a Path. It reads the content with the read_set module, so the file is recorded as a dependency. It then matches on the extension. The json and orb extensions go to parse_json, lolo goes to the loader's lower_source, and anything else becomes UnsupportedFormat. The lowerer is registered elsewhere, because the compiler does not own the lolo parser.

```mermaid
flowchart LR
A[parse_file] --> B[parse_json]
A --> C[lower_source]
A --> D[UnsupportedFormat]
```

## JSON parsing and comment stripping
Lines: 63-123
parse_json calls program_from_json in the base crate, which also reads shared records written as `$def`, and then stamps the schema with ensure_stamped. The question mark converts a serde_json error into ParseError.

parse_json_lenient first tries strict parsing and returns early on success. If that fails, it cleans the text and parses again. strip_json_comments is a small state machine over a Peekable iterator of chars. It tracks whether it is inside a string and whether the next char is escaped, so slashes inside strings are kept. A line comment is skipped to its newline, which is kept so line numbers stay right. A block comment is skipped to the closing star-slash. Despite what its doc comment on parse_json_lenient suggests, it removes only comments.

## Tests
Lines: 124-253
The first test module registers a source lowerer and checks that a small `.lolo` file parses into a one-orbital schema named Door. It uses tempfile to make a throwaway directory. Another test checks that an unknown extension gives UnsupportedFormat, using matches! with a guard in the pattern. The remaining tests parse minimal and richer JSON, strip comments and reject invalid JSON.

The def_ref_tests module takes a program with two identical traits, turns it into the shared `$def` form and checks that parsing the shared form gives the same value as parsing the plain text.

```mermaid
sequenceDiagram
Test->>parse_json: plain text
Test->>Value: from_json_str
Value->>Test: text with defs
Test->>parse_json: shared text
```

The rest of the compiler calls parse_file and parse_json at the start of every compile and validate run. The lazy phase and the loader also depend on its error type.
