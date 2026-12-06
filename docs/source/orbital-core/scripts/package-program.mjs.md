## What this file is for
Lines: 1-45
This Node script lays out the npm packages for a program that the orb binary runs, such as a shell or orb-desktop. The header describes two outputs: a platform package per target that holds the binary and the repo's templates, and a meta package that names the program and lists every platform package as an optional dependency. It has three commands, platform, meta and stage, and the usage text shows their flags.

PLATFORMS is an exported object keyed by names such as darwin-arm64 and windows-x64. Each entry has an os, a cpu, an exe suffix, and a target function that returns the Rust target triple, with a libc argument for Linux. The file also resolves the path of a split-symbols shell script next to itself with fileURLToPath on import.meta.url, the module's own location. The args function reads the command as the first item and then flag and value pairs, throwing on a bad pair. need returns a required option or throws a message naming the missing flag. write creates the parent folder and writes JSON with two-space indentation and a final newline.

## Which files ship
Lines: 57-90
trackedFiles runs git ls-files with NUL separators through execFileSync and returns a Set of absolute tracked paths plus the declared generated folders. This makes sure that a local build's ignored outputs never ship. shipsFrom decides about one path: with no tree filter everything ships, anything under a generated folder ships, and otherwise a directory ships and a file ships only if tracked. The check adds a path separator after the generated folder name so a sibling with the same prefix does not match.

repoOnly lists names that never ship, such as node_modules, .git, target and pnpm-lock.yaml. A comment says the scaffold generator in the base crate skips the same names. copyDir calls fs.cpSync recursively with a filter function built from those two rules. crateVersion reads Cargo.toml, cuts the package section with a regular expression and extracts the version. nativeGpuContract reads the renderers native contract file.

## The platform command
Lines: 96-172
The platform function builds one platform package. It checks the platform name against PLATFORMS and, for the Android shell, that the requested version equals the Cargo version. It copies the binary into bin and sets mode 0o755. When a repo is given, it copies every folder under templates, and for each renderers folder holding a package.json, copies it to a templates folder named almadar-renderers plus the shell name.

The Android part is strict. The package requires an android-native-gpu library and refuses the option for any other program. It reads the contract, checks the mode is production or research, requires the features argument to equal that mode's feature set exactly, and verifies the library is an arm64 ELF by its magic bytes and machine field. Then it writes the library, a manifest with contractVersion, abi, shellVersion, featureSet and a sha256, the contract itself, and the native template. Finally it writes package.json with the scoped name, os, cpu, a bin entry and public access. Plain JavaScript uses computed property keys here, as in the bin object.

## The meta command
Lines: 174-201
languageRange reads the language range from the Cargo manifest section package.metadata.orb. The comment says orb update installs only a program that declares one. meta checks the kind is shell or desktop, builds the program record with the shell name for a shell, and adds the language range. It writes the meta package.json with an orbProgram field and optionalDependencies built by Object.fromEntries over the platform list, each pinned to the same version. npm installs only the optional dependency that matches the user's os and cpu.

```mermaid
flowchart LR
A[stage] --> B[platform x5]
A --> C[meta]
B --> D[bin and templates]
C --> E[orbProgram]
```

## The stage command and entry point
Lines: 203-238
builtBinary returns the path of a platform's binary inside one cargo target directory that built every target, using the target triple, the profile and the exe suffix. stage clears the output, defaults libc to musl, computes the tracked tree once and loops over all platforms. For each it requires the binary to exist, calls platform with a spread copy of the arguments, copies a Windows debug file when needed, runs the split-symbols script with execFileSync to strip symbols into a symbols folder, and removes the pdb from the package. Then it calls meta for all five platforms.

The last block runs only when this file is the entry point, which it detects by comparing process.argv one to its own file URL, so the exported helpers can be imported by tests without side effects. The test file in the same folder imports PLATFORMS, args, builtBinary, repoOnly and shipsFrom. Which release step calls stage is defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Parsed
Parsed --> Platform : platform command
Parsed --> Meta : meta command
Parsed --> Staged : stage command
Staged --> Platform : each of 5 targets
Staged --> Meta : after all platforms
```
