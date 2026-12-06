## What this file is for
Lines: 1-30

This file defines the TypeScript shell: the Express web template wrapped as a BaseShell from orbital_core_base, plus the prebuilt web client beside it. The constant EXTENSIONS is a static slice of file extensions ts, tsx, js and jsx, and a private helper template turns a template name into a PathBuf by calling shell_template with the compile-time manifest directory.

web_client returns Option of PathBuf. It builds the almadar-web-client path and keeps it only if index.html exists, with Option filter and a closure. That is how a missing prebuilt client becomes None instead of an error.

express_shell builds a BaseShell with the name typescript, a description, the extensions, the almadar-shell template, the output directory dot, and the build, dev and test commands. The call then chains with_kernel_add_on kernel.node, a builder method that returns the modified value. Builder chains consume and return self, so each step moves ownership forward.

```mermaid
flowchart LR
A[template] --> B[web_client]
A --> C[express_shell]
D[EXTENSIONS] --> C
C --> E[BaseShell]
```

## Tests
Lines: 32-50

Two tests live in a cfg(test) module, which imports the Shell trait so its methods can be called on the value. One asserts that the template path ends with almadar-shell and contains a package.json, which proves the template ships with this crate. The other asserts name, extensions, build command and that generated code lands at the project root.

## How the crate uses it
Lines: 50-50

lib.rs re-exports express_shell. The shell_program module and the compiler use it to get the template and commands; the shell trait methods are defined in orbital_core_base.
