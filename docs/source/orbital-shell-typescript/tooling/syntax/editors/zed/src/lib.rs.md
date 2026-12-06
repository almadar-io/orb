## What this file is for
Lines: 1-17
This is the Rust source of the Zed editor extension for Orb. A Zed extension is compiled to WebAssembly, so it cannot bundle Node code. Instead it launches the orb-lsp language server, a Node program published on npm as @almadar/orb-lsp. The file imports HashSet, env and PathBuf from std, and the Zed extension API under the alias zed, together with its Result type.

A constant PACKAGE_NAME holds the npm package name. The struct OrbExtension has one field, installed, a HashSet of strings recording which packages were already checked in this session. The function get_package_path builds the path node_modules plus the package name under the current directory, which Zed sets to the extension's sandbox. It uses map_err with to_string to turn an io error into the string error type the API expects, and the question-mark operator returns early on failure.

## Installing the server
Lines: 18-55
install_package_if_needed is a method on OrbExtension that takes a mutable borrow of self and a language server id. It asks Zed for the installed version, which is an Option of a string. If a version exists and the package is already in the installed set, it returns at once.

Otherwise it reports the status CheckingForUpdate, asks for the latest version, and if the two differ it reports Downloading and calls npm_install_package. When that call fails, the error is swallowed unless nothing is installed at all, in which case the question-mark on Err re-raises it. This is a deliberate choice to keep an old working server instead of failing. On success it records the package name. The code compares an Option of a reference with Some of a reference, using as_ref to avoid moving the string.

```mermaid
flowchart LR
A[Installed version] --> B[Latest version]
B --> C[Download]
C --> D[Record installed]
```

## The Extension trait
Lines: 56-88
The impl block implements the trait zed::Extension for OrbExtension. A trait is a set of methods a type promises to provide. The new function creates an empty set. language_server_command installs the package if needed, builds the path to bin/orb-lsp.js inside the package, and returns a zed::Command. The command runs the Node binary found by node_binary_path with the arguments experimental-vm-modules, the server path and stdio. The unused worktree argument starts with an underscore to silence warnings. The macro register_extension with the type name generates the entry points the Zed host calls. Nothing else in the crate uses this file, because Zed loads the compiled module directly.
