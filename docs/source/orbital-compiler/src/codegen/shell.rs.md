## What this file is for
Lines: 1-15
This file belongs to the codegen module of the orbital-compiler crate. Each target platform, such as TypeScript, Android, Python, Rust or Swift, has a shell that supplies the runtime framework, and the compiler generates code into that shell.

The Shell trait and its error and config types are not defined here. They live in orbital-core so shell crates can depend on core instead of the compiler, which would otherwise create a circular dependency when the compiler registers those shells.

The pub use line re-exports Shell, ShellConfig, ShellError and ShellResult from the core base crate. A re-export is a use declaration marked pub, so old callers of the compiler's shell module keep compiling while the real definitions live elsewhere.

```mermaid
flowchart LR
A[orbital core base] -->|defines| B[Shell trait]
C[shell.rs] -->|re-exports| B
D[compiler callers] -->|import from| C
```

## The ShellRegistry
Lines: 16-58
ShellRegistry is a struct that owns a vector of boxed trait objects, Vec of Box dyn Shell. A trait object lets one vector hold different shell types behind one interface, and Box gives each a heap allocation with a single owner.

The methods are small. new creates an empty registry, register takes a Box and pushes it, so the registry takes ownership of the shell. get searches by name with iter, find and map, and returns Option of a shared reference to dyn Shell. as_ref turns the Box into that borrow, so the caller borrows from the registry and cannot outlive it. list collects the names into a Vec of string slices, and all returns an iterator through the return type impl Iterator, which hides the concrete iterator type.

Default is implemented by calling new, the usual convention for a type with a parameterless constructor. The file ends this part by also re-exporting BaseShell from core.

```mermaid
classDiagram
class ShellRegistry
class Shell
class BaseShell
ShellRegistry --> Shell : owns boxed
Shell <|-- BaseShell
```

## The test and how the crate uses it
Lines: 59-86
The test module is gated with cfg test, so it compiles only for the test build. The one test, test_shell_registry, builds a BaseShell with a name, a description, an extension list, a path and three command strings, which are its build, dev and test commands. It registers it and checks that list returns the single name, that get finds it, and that an unknown name gives None.

The rest of the compiler uses the registry to look up the shell for a target platform by name before generating code. Where the registry is filled and who calls get is defined elsewhere, not in this file.
