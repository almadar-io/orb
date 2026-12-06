## What this file is for
Lines: 1-42
This module defines IosShell, the Shell implementation for the SwiftUI iOS project. The Shell trait from orbital_core_base::shell describes where a project template lives, which commands build and run it, and how to copy and check it. The imports bring in ShellError and two string helpers, split_to_pascal_case and to_title_case.

CORE_SOURCES is a const slice of pairs, each a destination path and file text. The text comes from include_str!, a macro that reads a file at compile time and embeds it as a string, so AnyCodable.swift and Indirect.swift travel inside the binary. The struct IosShell holds one field, a PathBuf for the template. new finds the template through orbital_core_base::renderer_packs::shell_template, which is defined elsewhere, and with_template_path accepts anything convertible into a PathBuf through the Into trait bound. Default is implemented by calling new.

```mermaid
flowchart LR
A[new] --> B[find_template_path]
B --> C[shell_template]
D[with_template_path] --> E[IosShell]
```

## The Shell trait methods
Lines: 44-94
The trait impl returns constants: the name ios, a description, the extension swift, the generated folder Sources/OrbitalApp/Generated, and the build, dev and test commands. validate_structure walks an array of required files, project.yml, App.swift, ContentView.swift and Info.plist, joins each onto the output folder and returns ShellError::InvalidStructure when one is absent. The loop borrows each name with &required_files, so the array stays usable.

## Copying and initialising
Lines: 96-135
copy_template fails with ShellError::NotFound if the template is missing, copies the folder through copy_dir_recursive, then writes each CORE_SOURCES entry, creating parent folders first. A cfg(unix) block adds the execute bits to orb-build.sh using PermissionsExt. The question mark operator works on std::io::Error because ShellError must implement From for it, which is defined in core.

init_project copies the template, creates the generated folder, builds placeholder replacements from the project name, replaces text inside the files, then renames directories whose names contain placeholders.

## Checking the generated layout
Lines: 138-240
validate_generated_layout runs after generation. It reads the template's Swift file names with template_swift_basenames, reads project.yml, and parses its sources roots. For each manifest entry it rejects a basename that collides with a template file, because swiftc refuses two files with one name in a module, and it rejects a path that falls under no declared sources root, using Path::starts_with.

template_swift_basenames starts from the CORE_SOURCES names and collects the rest with collect_swift_basenames, a recursive function that fills a HashSet through a mutable reference, skips generated, build, DerivedData and .git with the matches! macro, and keeps files with the swift extension.

```mermaid
flowchart LR
A[validate_generated_layout] --> B[template_swift_basenames]
A --> C[parse_project_yml_sources]
B --> D[collect_swift_basenames]
```

## Reading project.yml and copying folders
Lines: 242-309
parse_project_yml_sources scans lines without a YAML crate. It tracks whether it is inside a sources key and the indent of that key. A line that dedents ends the block, and a line starting with a dash adds a PathBuf. It collects every sources block in the file, one per target. strip_prefix returns an Option, so the match handles the lines that are not list items.

copy_dir_recursive is visible to the crate. It creates the target, reads each entry, skips generated, build, DerivedData and .git, recurses into directories and copies files.

## Placeholders and names
Lines: 311-404
build_replacements builds a HashMap from placeholders such as APP_NAME, APP_PACKAGE, APP_CLASS_NAME, APP_TITLE and PROJECT_NAME to values. The static str key lifetime means the keys are literals. The bundle id uses bundle_segment, which keeps ASCII letters and digits and turns underscores into hyphens, because Apple signing refuses an underscore. replace_placeholders_in_dir recurses and rewrites text files with known extensions. rename_placeholder_dirs collects directories, sorts them deepest first so a parent rename does not break a child path, then renames. to_package_name lowercases, swaps hyphens and spaces for underscores and drops other characters.

```mermaid
sequenceDiagram
participant I as init_project
participant B as build_replacements
participant R as replace_placeholders_in_dir
I->>B: project name
B-->>I: HashMap
I->>R: replacements
R-->>I: files rewritten
```

## Tests and use
Lines: 406-548
The tests check the bundle id for four names, the shell's properties, package names, a collision with a template file, protection of the copied core types, a passing non colliding name, a path outside the sources roots, and that orb-build.sh delegates device work to a shared script. A small fixture function builds a fake template in the temp folder. The native_gpu module uses copy_dir_recursive, build_replacements and replace_placeholders_in_dir, and the backend module is documented to use to_package_name. The shell_program module builds IosShell and calls validate_generated_layout.
