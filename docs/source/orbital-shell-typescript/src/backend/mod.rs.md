## What this file is for
Lines: 1-20
This is the root module of the TypeScript backend, the part of the orbital-shell-typescript crate that generates a kernel-hosted TypeScript app from Orbital IR. The header says it produces the client's runtime files and the server's program, in the layout of the KFlow shell: shared entity interfaces and Zod schemas, a web client around the kernel that fetches a client program file, and a Node server host that runs the served program on the native kernel add-on.

The first lines are pub(crate) use statements. They re-export the Backend trait and the GeneratedFile and GeneratedOutput types, the IR types such as OirModule, OirType and OirValue, and HashMap, so every submodule that does a glob import of this module sees them. pub(crate) means visible inside this crate only. NAMED_SCHEMA_MODULE_BINDING is a crate-visible constant, and generate_env_manifest and ts_member_name come from the crate's codegen module.

## Configuration types
Lines: 22-76
ExtraComponentMapping is a struct with a component and a category, with derive attributes for Debug and Clone. A derive macro writes the trait implementation for you. TypeProjection is an enum with variants Wire and HostInput, deriving Default and marking Wire with the default attribute, plus Copy, PartialEq and Eq so it can be compared and passed by value.

TypeScriptBackend is a public struct holding the type projection, strict and jsdoc flags, a target string, optional extra mappings in a HashMap, the schema language, a dev_logs flag, and the three program fields: the browser schema, the served schema and a Vec of lazy programs. Option marks a value that may be absent. The Default implementation is written by hand in an impl Default block and returns Self with the full target, English and no schemas.

```mermaid
classDiagram
TypeScriptBackend --> TypeProjection : type_projection
TypeScriptBackend --> ExtraComponentMapping : extra_mappings
TypeScriptBackend --> LazyProgram : browser_lazy
```

## Internal files
Lines: 78-117
GeneratedFileType is a crate-visible enum of file kinds with an allow attribute that silences the unused warning. InternalFile is a struct with a path, content and file type. Its constructor new is generic over impl Into<String>, which lets a caller pass a string slice or an owned String; the body calls into to convert. into_generated_file consumes self, taking ownership, and builds the core crate's GeneratedFile.

## Generation
Lines: 119-166
TypeScriptBackend::new returns the default. generate_internal is a private method that builds a Vec of InternalFile. It takes the distinct entities from the module, so a runtime entity shared across orbitals gets one declaration, and slices them with an open range. It pushes the shared entities, schemas, event types, trait configs, kernel index, dispatch file and package json. For the client or full target it adds the kernel client files, and for the server or full target it adds the served program and, when generate_env_manifest returns Some, a .env.example file and SECRETS.md, matched with if let on a tuple.

## The Backend trait
Lines: 168-220
impl Backend for TypeScriptBackend implements a trait defined in the core base crate. generate wraps the internal files into GeneratedOutput, mapping each with into_generated_file and collecting, and adds the kernel host warnings. generate_with_mode matches the ShellMode enum to a target string, builds a new backend by copying each field, cloning where the type owns heap data, and generates with it. name returns the static string typescript, and supports_browser_stored_entities is true when a browser schema is present.

```mermaid
sequenceDiagram
Compiler->>Backend: generate_with_mode
Backend->>TypeScriptBackend: copy with target
TypeScriptBackend->>TypeScriptBackend: generate_internal
TypeScriptBackend->>Compiler: GeneratedOutput
```

## Submodules and tests
Lines: 222-645
The module declares its children: kernel_host as public, and shared, types and utils as private. It re-exports map_type_ts and map_type_ts_with_projection, the utils helpers, the EntityFieldInfo struct from shared and classify_oir_type from types. The comment says the former single backend file was split and the public API kept.

The test module has characterization tests that pin the exact TypeScript string for each OirType arm, such as date unions, enum literal unions, arrays, maps, optionals, structs and payload references, and tests that the generated entity and schema files contain descriptions and constraints such as email, max and min, that constraints chain before nullable and optional, that the update schema is partial, and that the input schema omits timestamps. The closing comment block refers to compiled-path tests for the trait binding that are not in this file.

The crate's library file re-exports TypeScriptBackend and ExtraComponentMapping, and the shell program calls the Backend trait methods. The code generators live in the shared, types, utils and kernel_host children.
