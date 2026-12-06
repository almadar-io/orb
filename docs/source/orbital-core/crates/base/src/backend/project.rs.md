## What this file is for
Lines: 1-66
This file writes a generated project to disk from a resolved program. Its opening comment calls it the shell side of a compile. It sits in the backend module of orbital-core's base crate, beside the Backend and Shell traits it uses, and it is the one place where a backend's in-memory output becomes files.

It imports Backend, GeneratedOutput and ShellMode from the generate module, Shell and ShellError from the shell module, and the thiserror crate's Error derive. WriteOptions is a struct that says how the writing happens: whether to copy the shell template first, whether to clean existing generated files, which ShellMode to use, and an optional map from service ids to the runtimes they run on. It derives Serialize and Deserialize with camelCase names, and the optional field is skipped when None.

WriteError is an enum deriving thiserror's Error. Each variant has an error attribute with a message format. The from attribute on Shell and Io generates From implementations, so the question mark operator converts a ShellError or an io error into a WriteError automatically. Backend carries a plain String.

ORB_MANIFEST_FILE names the manifest file. WORKSPACE_RELATIVE_PREFIXES is a constant slice of path prefixes, and the long comment explains each: paths starting with packages, Sources, app/src/test or app/src/main/assets are written under the output root rather than under the shell's generated directory.

## write_project
Lines: 67-194
write_project is generic over a Shell S and a Backend B, with the bounds stated in a where clause. The output directory is impl AsRef<Path>, so callers may pass a string or a path. It returns Result of GeneratedOutput or WriteError. It starts a tracing span and holds the guard in a variable named _span, so the span stays open until the function ends.

The steps follow in order. If copy_template is set, it copies the template through init_project. If clean is set, it clears generated files. Then it checks the backend with ensure_backend_supports and ensure_services_hostable, and generates through generate_with_mode. The span helper in_scope runs a closure inside a span and returns the closure's value.

A guard against shipping broken stubs scans every file line by line for the unsupported operator marker or the literal type mismatch marker. flat_map with a move closure produces one message per bad line, and if any exist the function returns a Backend error with a count and the list. The check runs before anything is written.

Then it creates the output and generated directories and reads the previous manifest. Each file is placed with resolve_manifest_path, its parent created, and its content written. The question mark converts io errors into WriteError. A set of the new paths is built with a BTreeSet. For any path in the previous manifest but not the new one, the file is removed and empty parent folders are pruned. The new manifest is written. If the shell has a kernel add-on, it is shipped beside the program through ship_kernel_beside_program, defined elsewhere, and any warnings are appended. The output is returned.

```mermaid
flowchart LR
A[write project] --> B[ensure backend supports]
A --> C[generate with mode]
A --> D[marker scan]
A --> E[write files]
A --> F[prune stale]
```

## Checks and path rules
Lines: 195-260
ensure_backend_supports collects the names of entities flagged browser. If there are some and the backend does not support them, it returns a Backend error starting with the code ORB_SHELL_LOCAL_ENTITY_UNSUPPORTED. It runs before any file is written.

ensure_services_hostable applies only to a Full mode build with a backend that does not support browser-stored entities, which is how this file detects a shell with no browser leg. It reads the service runtimes from the options, or from a baked registry when none were given, using as_ref and unwrap_or. It collects the services the program invokes that run only in the browser, and refuses with SERVICE_RUNTIME_UNSUPPORTED if there are any. Both checks are generic over B and use Result's question mark in the caller.

resolve_manifest_path is the one rule that maps a logical path to a physical one. It checks whether the path starts with any workspace-relative prefix and joins to the output directory, otherwise to the generated directory. It is pub(crate), so only this crate can call it. physical_relative_path reuses it with an empty root and drops current-directory components, so callers get the same path the writer used.

```mermaid
flowchart LR
A[logical path] --> B[resolve manifest path]
B -->|prefix match| C[output dir]
B -->|otherwise| D[generated dir]
```

## Manifest, pruning and public folder
Lines: 261-342
read_orb_manifest reads the previous manifest and returns an Option of BTreeSet. Both the file read and the JSON parse use ok, so a missing or corrupt file gives None, and the comment says that makes pruning never destructive. write_orb_manifest serializes the new set as pretty JSON and writes it.

prune_empty_dirs walks up from a directory removing empty ones until it reaches the stop directory. It is a loop with let else statements that return on any failure: unreadable directory, a non-empty one, a failed removal, or no parent. It never removes the stop directory or anything above it.

resolve_public_dir finds the program's public folder beside the source file. A let else destructures two canonicalize results at once and returns an error string if either fails, then checks that the result is a directory and that it starts with the program's base, which blocks a path that climbs out with dots. copy_public copies a folder recursively byte for byte, calling itself for subdirectories and fs::copy for files.

## Tests and use by the crate
Lines: 343-457
The tests module defines a tiny backend, OneFile, that returns one file, and a shell helper that builds a BaseShell pointing at a template path that does not exist. Tests use a temporary directory from the tempfile crate. They check that a project is written into a fresh directory for both a root and a nested generated directory, that every path reported by written_files exists on disk, that the manifest stays logical, that the public folder copies byte for byte, and that a missing folder or one outside the program is rejected.

The rest of the crate uses this file as the writing step: the comment says every shell program runs write_project on the resolved program orb hands it. Other modules in the crate that call it, and the code that passes WriteOptions, are defined elsewhere.
