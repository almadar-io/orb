## What this file is for
Lines: 1-31
This file defines the Shell trait and a ready-made implementation of it. Its header says the trait lives in orbital-core so shell crates can implement it without depending on the compiler, which breaks a circular dependency when the compiler registers those shells.

The imports are Path and PathBuf from the standard library and the thiserror crate's Error derive. ShellError is an enum with four variants: NotFound, InvalidStructure with named fields for a path and a message, Io, and Template. The error attributes give each a message, and the from attribute on Io makes io errors convert automatically through the question mark operator. ShellResult is a type alias for Result with ShellError, so signatures stay short.

```mermaid
classDiagram
ShellError <|-- NotFound
ShellError <|-- InvalidStructure
ShellError <|-- Io
ShellError <|-- Template
```

## The Shell trait and ShellConfig
Lines: 32-96
Shell is the trait every target platform implements, with Send and Sync as supertraits. It has required methods for the name, description, file extensions, template path, project initialization, template copying, generated directory, structure validation and the build, dev and test commands. Methods returning references, such as extensions and template_path, borrow from self, and the compiler ties the lifetime of the result to the borrow.

Two methods have default bodies. kernel_add_on returns None, and its comment says it names the native add-on file that write_project ships into the project's kernel folder. clean_generated removes the generated directory if it exists and recreates it, using the question mark operator to turn io errors into ShellError.

ShellConfig is a plain Debug and Clone struct with a name, a template path, an output directory and a project name. Nothing in this file uses it, so how it is used is defined elsewhere.

## BaseShell
Lines: 97-221
BaseShell is a concrete shell made of data. Its fields are mostly &'static str, borrowed text that lives for the whole program, plus a PathBuf for the template and an optional kernel add-on. The new function takes eight arguments, with an allow attribute silencing the lint about too many arguments, and sets the add-on to None. with_kernel_add_on takes self by value, sets the field and returns self, which is the builder style that lets calls chain without copying.

The Shell implementation returns each stored field. init_project copies the template with placeholder replacement and then creates the generated directory. copy_template checks that the template path exists and returns NotFound with the path as text if not, then copies recursively. validate_structure checks that the output directory and the generated directory exist, and returns InvalidStructure with the path and a message otherwise.

```mermaid
classDiagram
Shell <|-- BaseShell
BaseShell --> ShellError : returns
```

## Copying the template
Lines: 222-382
is_excluded_scaffold_entry decides which names never get copied into a scaffold. It uses the matches macro with an or-pattern of strings over the result of to_str, which is an Option, so names that are not valid text never match. The list holds build and tool leftovers such as node_modules, .git, dist and pnpm-lock.yaml, and the comment explains that a submodule's .git is a file and so must be excluded as an entry.

copy_dir_recursive creates the destination, reads the source directory and copies each entry, skipping excluded names and calling itself for subdirectories. copy_dir_with_replacements does the same but, for text files, reads the file, replaces placeholders and writes it, while other files are copied as bytes. The decision uses matches on the extension against a list of languages, or a dotfile name that does not contain lock.

build_replacements fills a HashMap with placeholders such as the app name, title, site name, backend name, Firebase project id and ports. It uses to_title_case and to_kebab_case_simple from str_utils. replace_placeholders loops over the map and calls str::replace for each. Each replace allocates a new String, which is simple but copies the text once per placeholder.

```mermaid
flowchart LR
A[copy dir with replacements] --> B[is excluded scaffold entry]
A --> C[build replacements]
A --> D[replace placeholders]
```

## Tests and use by the crate
Lines: 383-417
The scaffold_tests module builds a temporary template with manifests and lockfiles, then checks that copy_dir_recursive leaves out both lockfiles and keeps package.json and the workspace file. Because the tests are in the same file, they can import the private function directly.

The rest of the crate uses this file through the Shell trait. write_project in the sibling project file takes a Shell, and calls name, init_project, clean_generated, generated_dir and kernel_add_on, and its tests build a BaseShell. Concrete shell crates are defined elsewhere.
