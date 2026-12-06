## What this file is for
Lines: 1-42

This file defines ChromeShell, the scaffold side of the chrome-extension shell. Where the backend writes generated files, the shell owns the static template directory, called chrome-shell, that holds the Manifest V3 project skeleton: vite configs, a worker, a panel and so on. It implements the Shell trait from orbital_core_base.

ChromeShell is a struct with one private field, template_path, a PathBuf, which is the owned path type. The constructor new calls find_template_path, which delegates to the shared shell_template function in orbital_core_base. That function applies the one lookup order: an environment variable, then beside the binary, then the checkout. The env! macro reads CARGO_MANIFEST_DIR at compile time, so the fallback is baked into the binary.

with_template_path takes impl Into of PathBuf, a generic argument that accepts a String, a Path or a PathBuf and converts it. Default is implemented by calling new, which is the standard way to let callers write ChromeShell default.

```mermaid
flowchart LR
A[ChromeShell new] --> B[find_template_path]
B --> C[shell_template]
D[with_template_path] --> E[template_path]
```

## The Shell trait implementation
Lines: 44-119

The impl Shell for ChromeShell block answers a list of simple questions the compiler asks every shell. name returns chrome-extension, extensions lists ts and tsx, generated_dir is src/generated, and the build, dev and test commands are pnpm scripts. Each returns a borrowed str with a lifetime tied to self or a static one, so no allocation is needed.

init_project copies the template and then edits package.json, replacing the placeholder name with the real project name using read_to_string, a string replace and write. The question mark operator propagates errors early; the ShellError type must be convertible from std io errors for that to compile, which the file implies and the definition elsewhere provides.

copy_template returns a ShellError NotFound if the template path is missing, otherwise it calls the private copy_dir_recursive. validate_structure checks that required files exist and returns the InvalidStructure variant with a message and a path when one is missing.

## Recursive copy and the test
Lines: 121-164

copy_dir_recursive creates the destination if needed, reads the source with read_dir, and for each entry skips directories named generated, node_modules or .git. File names are OsString values, so to_string_lossy gives a Cow that is cheap when the name is valid UTF-8. Directories recurse; files are copied with std fs copy.

The single test, behind cfg(test), builds a ChromeShell and asserts its name, extensions, generated directory and commands, which protects the contract other code relies on.

## How the crate uses it
Lines: 164-164

The shell_program module creates a ChromeShell and passes it to write_project together with the ChromeBackend. lib.rs re-exports ChromeShell at the crate root.
