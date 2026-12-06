## What this file is for
Lines: 1-34

This file builds the lolo language reference out of the parser's own code. The module doc says that every AST construct is listed with its doc comment and its fields, taken from ast.rs, and that the vocabulary comes from keywords.rs. It lives in the tooling folder of the orbital-lolo crate, and it is the source of truth for the reference that the orb command and installed language packages publish.

Two public structs describe the data. ConstructField has a name, a ty and a doc, all of type &'static str, and Construct has a name, a kind, a doc and a slice of fields. Both derive Debug, Clone, Copy, PartialEq, Eq and serde::Serialize. Copy works here because every field is a shared static reference, which is a plain pointer. The serde rename attribute makes the field called ty appear as type in the JSON, since type is a Rust keyword.

The table itself is not written by hand. The include! macro pastes in a file named ast_reference.rs from the build output directory, produced by the crate's build script. That generated code supplies a CONSTRUCTS constant. The two functions constructs and construct read it: constructs returns the whole static slice, and construct looks one up by name with an iterator find, returning an Option of a static reference.

```mermaid
flowchart LR
A[Build script] --> B[CONSTRUCTS]
B --> C[constructs]
B --> D[construct]
D --> E[Construct]
```

## Finding real examples
Lines: 35-91

examples takes a construct name and a slice of parsed programs and returns a Vec of strings, each one a real occurrence printed by the formatter. It imports format_node and Node from the crate's format module. A local closure named add takes a Node, prints it, and pushes the text onto the output Vec; the closure borrows out mutably, so the code uses it only inside the loops.

For each program it matches on the name string. Orbital, UseDecl, ExpectsDecl, TypeAlias, Entity, EntityField and Page each walk the right lists with iterator adapters: chain joins two iterators, flat_map flattens a nested list, and for_each runs the closure. The default arm loops over every trait and matches again on the name for Trait, State, Transition, Emit, Listen, Tick and ConfigField. An unknown name matches nothing and adds nothing.

At the end the results are sorted by string length with sort_by_key, and dedup drops adjacent duplicates, so the shortest example comes first. Because iterators are lazy, nothing runs until for_each consumes them.

## Tests of the reference data
Lines: 93-171

The first test module checks the generated table and the examples. every_construct_carries_its_doc_comment collects the names of constructs whose doc is blank and asserts that the list is empty, so a new AST type without a doc comment fails the build. a_struct_lists_its_fields_with_types looks up Trait and checks its kind and the type of its name field. an_enum_lists_its_variants does the same for Persistence.

Two constants, DOOR and SHED, are small lolo programs written as string literals with escaped quotes and newlines. A helper called program parses a string with crate::parse_str. The example tests check that examples are real nodes printed by the formatter, that the shortest occurrence comes first when two programs are given, and that a construct with no occurrence, or an unknown construct name, gives an empty list. an_unknown_construct_is_none covers the lookup. The expect calls turn a missing value into a panic with a message, which is normal in tests.

## Exporting the language data
Lines: 172-352

A second module, language_data_export, is compiled only for tests, because it carries a cfg(test) attribute. Its doc comment explains that the package @almadar/core ships these files as installed language data, so a lolo program can read the parser's own lists. The Rust here stays the source of truth, and a test fails when the committed copy drifts.

ValidationCode is a small serializable struct with a code, a category and a description. The generic function pretty takes any T that is Serialize and may be unsized, which the bound ?Sized allows, and prints JSON with a final newline. vocabulary_with_orb builds a JSON value from the keyword vocabulary and adds the English orb table, the field type names and the reserved CLI words from orbital_core_base. Two tests assert that the vocabulary publishes the core's reserved words and field types.

std_atoms_dir finds the folder of std command line atoms, using the ALMADAR_ROOT variable if set and otherwise the nearest ancestor of the crate directory that has the folder. It returns an Option, so the other tests can skip when the monorepo is absent. declared_codes digs through lowered JSON to collect the entries of each trait's codes knob. std_programs reads every .lolo file in a directory, sorts the paths, and lowers each with parse_and_lower.

registry merges the Rust codes with the codes the std atoms declare. It uses a BTreeMap so the result is sorted by code, rejects incomplete declarations, and returns an error when two atoms declare the same code differently. A match with a guard distinguishes a conflicting duplicate from an identical one. rust_codes reads the code lists from the compiler crate and chains the inline codes. validation_codes and generated tie it together into three named files.

```mermaid
flowchart LR
A[rust_codes] --> D[registry]
B[std_programs] --> C[declared_codes]
C --> D
D --> E[validation_codes]
E --> F[generated]
```

## Checking how findings use codes
Lines: 353-481

code_shaped decides whether a string looks like an error code: it contains an underscore, starts with an uppercase letter and holds only uppercase letters, digits and underscores. code_literals walks a serde_json Value recursively and collects such strings. finding_code_problems walks a trait's JSON and reports two problems: a reference to a codes knob entry that is not declared, and a literal code inside a finding. trait_problems clears the config of a clone and runs the walk. The recursive match over the Value variants String, Object and Array is the usual way to traverse JSON in Rust.

The test a_finding_reads_its_code_from_its_atoms_declared_codes_knob runs this over every std atom and fails if any finding uses a literal or an undeclared code. control_a_literal_or_undeclared_finding_code_is_refused builds small JSON values with the json! macro to prove that the check itself can fail. Such a control test shows that a green result means something. every_std_declared_code_is_in_the_registry_exactly_once uses a BTreeSet to detect duplicates and compares each declared code with its registry entry.

## Retired codes and drift checks
Lines: 482-672

RETIRED_RUST_CODES is a long const slice of code names that once came from Rust validation and are now owned by std lint atoms. retired_without_owner lists the retired codes that no declared code covers. The test every_code_retired_from_the_rust_enum_has_a_std_owner checks that none of them is still in the Rust ErrorCode enum and that each one has a std owner. registry_has_one_declaration_per_code covers the merge with a closure that builds codes, and asserts a conflict message and an error for a blank description.

core_dir and generated_dir point at the TypeScript shell's generated language folder using env!("CARGO_MANIFEST_DIR"), a macro that reads a build time variable. drift compares each generated file with the committed one using filter_map and a match with a guard, returning stale or missing messages. language_reference_json_is_current regenerates the files when LANGUAGE_REFERENCE_WRITE is 1, skips when the sibling package is absent, and otherwise asserts there is no drift, printing the command to regenerate. The last test uses a temporary directory to prove that drift detection notices a changed keyword and a deleted file.

The rest of the crate uses this file through its public surface: constructs, construct and examples feed the reference command, and the test module keeps the published JSON in step with the parser.
