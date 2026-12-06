## What this file is for
Lines: 1-47
This file is the per-language test generator framework of the compiler's testing module. It writes source text for test files that sit beside generated application code, one generator per backend language. It differs from the exhaustive generator in the same module, which builds structured cases rather than source files.

The imports pull the intermediate-form types OirEffect, OirEntity, OirModule, OirPage and OirTrait from orbital_core_base, plus a to_snake_case helper and from_json_str, which the generated Rust text mentions. PathBuf from the standard library holds file paths.

GeneratedFile is a plain struct with a relative path, the content and a file type. Its constructor new takes impl Into<PathBuf> and impl Into<String>, so a caller may pass a string literal or an owned String and the function converts it. That is a generic argument with a trait bound, resolved at compile time. GeneratedFileType is a Copy enum naming the kinds of output: Entity, Trait, Page, Route, Test, Barrel and Config. This file only uses Test.

```mermaid
classDiagram
GeneratedFile --> GeneratedFileType : file type
```

## The TestGenerator trait
Lines: 48-97
TestGenerator is the trait every backend implements. It requires Send and Sync as supertraits, meaning an implementor must be safe to move and share across threads. Two methods return &'static str, a borrowed string that lives for the whole program: name and test_extension.

Five methods are required: generate_entity_tests, generate_trait_tests, generate_effect_tests, generate_page_tests and generate_integration_tests. Each takes a borrowed piece of the intermediate form and returns a Vec of GeneratedFile. The effect method takes a slice, &[OirEffect], which borrows a run of values without owning them.

generate_all_tests is a default method. It is written once in the trait and calls the required methods: one loop for entities, one for traits, one for pages, and a single integration call. The results are merged with extend into one Vec. Any implementor gets it for free, which is how a trait shares behavior while leaving the language specifics to the implementor.

```mermaid
flowchart LR
A[generate all tests] --> B[entity tests]
A --> C[trait tests]
A --> D[page tests]
A --> E[integration tests]
```

## The Vitest generator
Lines: 98-291
VitestGenerator is a unit struct with no fields, and it implements TestGenerator for TypeScript. name returns vitest and the extension is test.ts.

The entity method builds one big string with the format! macro and a raw string literal, r#"..."#, which lets the template contain quotes without escaping. Because format! treats braces as placeholders, every literal brace in the generated TypeScript is doubled. Named arguments such as name and field_defaults fill the template. The field defaults come from an iterator chain: iterate the fields, filter to required ones that are not id, map each to a line using default_value_for_type, collect into a Vec of String and join with newlines. The field tests do the same with a different filter.

The trait method uses the trait's initial_state, a method defined elsewhere, and turns each transition into a test case. A match on OirTransitionFrom produces the text for the source, with a bar joining multiple states and a star for any. The effect method returns an empty Vec, with a comment that effect tests are part of the trait tests. The page method renders one test per section, and the integration method writes a single file at tests/integration.test.ts.

## The Cargo and Pytest generators
Lines: 292-711
CargoTestGenerator targets Rust with the extension rs. Its templates wrap tests in a module marked cfg(test), and use #[test] attributes. The entity template includes a serialization round trip through from_json_str, which is why that import sits at the top. Names go through to_snake_case, a helper from orbital_core_base. The trait template uses split_to_pascal_case for the initial state, and an enumerate call supplies an index so each transition test gets a distinct name. The from field is formatted directly, so OirTransitionFrom must implement Display, which is defined elsewhere. The integration tests use #[tokio::test], an attribute macro for async tests.

PytestGenerator targets Python with the extension py. It follows the same shape, so the three impl blocks have the same five methods with different text. The templates use test classes and docstrings. Initial states are upper-cased, and the page and integration templates assume modules in the generated project, such as a main module with create_app, which this file cannot confirm.

The repeated structure shows the trade of the design: each backend is a separate type, with no shared template engine, so a change to the test layout is written three times.

## Default value helpers
Lines: 712-820
Three private functions return a literal in the target language for a given OirType: default_value_for_type for TypeScript, rust_default_value for Rust and python_default_value for Python. Each returns &'static str because every result is a string constant.

Each is one match over OirType. The match is exhaustive, with no wildcard arm, so adding a new variant to OirType makes this file fail to compile until the three helpers handle it. Patterns such as OirType::Sized { .. } ignore the fields of a struct-like variant, and the or-pattern bar groups variants with the same result. A guard in the Rust helper, if width.is_float(), separates float widths from integer ones. A comment on TypeRef says generation needs a depth cap and so uses an empty placeholder.

```mermaid
flowchart LR
A[OirType] --> B[default value for type]
A --> C[rust default value]
A --> D[python default value]
```

## Tests and how the crate uses the file
Lines: 821-861
The tests module is compiled only under cfg(test). One test builds an entity with a title and a boolean field, runs VitestGenerator and checks that one file comes back that contains describe('Task' and the field name. The other builds a trait with two states and one transition and checks that the Cargo output names the trait and has the initial state test.

The helpers new on OirEntity, OirField, OirTrait and OirState come from orbital_core_base. Which part of the compiler selects a generator, and how generated files get written to disk, is defined outside this file. What this file offers is the trait, the three generators and the GeneratedFile record they return.
