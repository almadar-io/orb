## What the file is for
Lines: 1-52
This file implements the Shell trait of orbital_core for Rust and Cargo projects. A shell is the half of a code generator that knows how a project is laid out and built; the Backend in backend.rs decides which files to write. It imports Shell and ShellError, a title case helper and the path types.

RustShell is a struct with one private field, template_path, a PathBuf. The new constructor looks the template up at run time through find_template_path. for_renderer takes a RustRenderer and picks a template name with a match: rust-shell for All and rust-terminal for Tui. The private template function calls orbital_core::renderer_packs::shell_template with the name and the manifest directory of this crate. The env! macro reads CARGO_MANIFEST_DIR at compile time, giving the crate's source location, and the comment says the lookup order is the ORBITAL_SHELLS_DIR variable, then a folder beside the binary, then the checkout. with_template_path takes anything convertible into a PathBuf, using the generic bound impl Into<PathBuf>, which accepts a string slice, a String or a PathBuf. Default is implemented by calling new.

```mermaid
flowchart LR
A[RustRenderer] --> B[for renderer]
B --> C[template name]
C --> D[shell template lookup]
D --> E[template path]
```

## The Shell trait methods
Lines: 53-128
The impl of Shell for RustShell gives the facts of the shell. name returns the static str rust, description returns a sentence about the native host running the served program on the kernel with Dioxus and terminal clients, and extensions returns a slice with rs. generated_dir returns a dot, so generated files go to the project root, and the commands are cargo build with the release flag, cargo run and cargo test. Returning &'static str and &[&'static str] means the values are compile time text.

validate_structure takes the output folder and checks that Cargo.toml and src/main.rs exist, returning Err with the ShellError::InvalidStructure variant that carries the path and a message built with format!, or Ok with the unit value. The loop uses a reference to each name in the array and joins it to the folder.

copy_template returns NotFound when the template folder is missing, copies it with copy_dir_recursive and then derives a project name from the last path component of the output folder. The chain file_name, map to a lossy string and unwrap_or_else gives orbital-app when there is no name. It builds the replacements and applies them to the whole tree. The question mark operator converts errors, which works because ShellError implements From for the I/O error type. init_project copies the template and creates the generated folder; the project name is discarded with let underscore.

```mermaid
stateDiagram-v2
[*] --> Template : copy template
Template --> Replaced : replace placeholders
Replaced --> Validated : validate structure
Validated --> [*]
```

## Copying and placeholders
Lines: 129-209
copy_dir_recursive creates the destination if needed and walks the source with read_dir. Each entry is a Result, so there is a question mark after the loop item too. It skips four names: generated, target, .git and Cargo.lock, which are build products or history that a new project must not inherit. A directory is copied by calling the function again, which is recursion, and a file with std::fs::copy.

build_replacements returns a HashMap from the two placeholders, the app name and the app title, to strings. The key type is &'static str, so the placeholders are literals, and the title comes from to_title_case. replace_placeholders_in_dir walks the new project. For each file it reads the extension with and_then and to_str, and handles only rs, toml, md and txt, using the matches! macro on a set of patterns joined by a vertical bar. For those files it reads the text, runs replace for each placeholder and writes the file back. This is how the template main.rs, whose text has the title placeholder, becomes a stub that names the real app. Binary files are never read, which avoids a UTF-8 error.

The only test checks that a new shell reports the name rust, the extension rs and the generated directory dot. In the crate, lib.rs re-exports RustShell, and the compiler's project writer calls these trait methods with the Backend.

```mermaid
flowchart LR
A[template folder] --> B[copy recursive]
B --> C[project folder]
C --> D[replace placeholders]
D --> E[text files updated]
```
