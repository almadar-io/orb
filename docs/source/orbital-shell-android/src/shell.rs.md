## What this file is for
Lines: 1-40
This file implements the Shell trait for Android. Where backend.rs produces the Kotlin source text, the shell is the part that knows about the project around it: where the Gradle template lives, which commands build and run it, what files must exist, and how a template becomes a project with the right package name. The AndroidShell struct holds one field, a PathBuf for the template folder.

new finds the template at run time through find_template_path, which calls renderer_packs::shell_template from orbital-core-base with the name android-shell and the crate's source folder from env!("CARGO_MANIFEST_DIR"). The comment says there is one template lookup order: an environment variable, then beside the binary, then the checkout. with_template_path takes impl Into<PathBuf>, a generic bound that accepts a string, a Path or a PathBuf without the caller converting. Default is implemented by calling new, which is the usual Rust way to keep the two constructors consistent.

## The Shell trait methods
Lines: 42-133
impl Shell for AndroidShell fills in the trait. The simple methods return fixed values: the name android, a description, the extension kt, the generated folder app/src/main/kotlin/generated, and the Gradle commands for build, dev and test.

validate_structure checks that four required files exist under the output folder, such as settings.gradle.kts and app/src/main/AndroidManifest.xml. It returns ShellError::InvalidStructure with the missing path and a message. The error type is defined in orbital-core-base. Returning Result with Ok(()) is the idiom for an operation that either succeeds or explains.

copy_template refuses a missing template with ShellError::NotFound, copies the tree, and on unix sets the executable bits on gradlew through the PermissionsExt trait, which is under cfg(unix) so it does not compile elsewhere. The project name is read from the output folder name with a fallback, placeholders are replaced in file contents, and then placeholder directories are renamed. init_project copies the template, creates the generated folder, writes local properties and copies the native library. The question mark operator returns early on any error and converts io errors into ShellError.

```mermaid
flowchart LR
A[init_project] --> B[copy_template]
B --> C[replace placeholders]
B --> D[rename dirs]
A --> E[write_local_properties]
A --> F[copy_native_lib]
```

## Environment-driven helpers
Lines: 135-173
write_local_properties reads ANDROID_HOME, falling back to ANDROID_SDK_ROOT with or_else, and returns early without error if neither is set. Otherwise it writes local.properties with an sdk.dir line. It is pub(crate), so other modules in the crate, such as native_gpu.rs, can call it.

copy_native_lib reads ORBITAL_NATIVE_LIB_DIR. If it is unset it does nothing. If it is set it requires arm64-v8a/liborbital_ffi.so inside it and returns a clear NotFound error otherwise, never guessing another location. It then creates the jniLibs folder and copies the file. This shows explicit error handling instead of a silent default.

## Copying and placeholder substitution
Lines: 175-294
copy_dir_recursive walks a folder with read_dir and copies each file, recursing into folders. It skips names such as generated, build, .gradle, .git and local.properties, so build output is never copied into a new project. Recursion is how the function follows the shape of a tree.

build_replacements returns a HashMap from placeholder strings to values. The lifetime static on the keys says they are string literals. The package name comes from to_package_name; the application id is built as com.orbital plus the package, with a comment that Gradle's manifest merger rejects an id without a dot. replace_placeholders_in_dir recurses, filters by file extension using the matches! macro, reads each text file, applies every replacement and writes it back. to_package_name lowercases, replaces dashes and spaces with underscores and removes anything else that is not alphanumeric, using a closure as the pattern.

rename_placeholder_dirs collects every directory with collect_dirs, sorts by path depth and reverses, so the deepest folders are renamed first and parent paths stay valid. A new name with dots is split into nested folders by replacing the dot with a slash. The sort_by_key call takes a closure that returns the number of path components.

## The tests
Lines: 296-521
The tests check the shell's properties and that the package id is reverse DNS, with a temporary tree proving a placeholder folder becomes nested folders. The environment tests share a static ENV_LOCK, a Mutex around the unit type, because environment variables are process wide and tests run on parallel threads. A poisoned lock is recovered with unwrap_or_else and into_inner. Each test saves and restores the variable it changes.

The last tests read the real template: it ships no notes-specific android test, and the Gradle file pins Coil 2.6.0 with its SVG decoder and no Coil 3, because Coil 3 needs Kotlin 2.

```mermaid
sequenceDiagram
participant T as Test
participant L as ENV_LOCK
participant F as Function
T->>L: lock
T->>F: set env and call
F-->>T: Result
T->>L: restore env
```

## How the crate uses it
Lines: 521-521
The crate root re-exports AndroidShell. The shell_program module builds an AndroidShell and hands it to write_project. native_gpu.rs reuses copy_dir_recursive, to_package_name, replace_placeholders_in_dir and write_local_properties through crate::shell.
