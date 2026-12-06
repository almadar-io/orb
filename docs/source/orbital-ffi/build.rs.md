## What this file is for
Lines: 1-8
This is the build script of the orbital-ffi crate. Cargo compiles and runs a build.rs file before building the crate itself, and anything it prints in the form cargo colon something becomes an instruction to Cargo. The script has only a main function with two jobs.

First it prints cargo:rerun-if-changed for native/apple_log.c, which tells Cargo to rerun the script only when that C file changes. Second, it reads the environment variable CARGO_CFG_TARGET_VENDOR, which Cargo sets to describe the target being built, not the machine running the script. as_deref turns the Result of an owned String into a Result of a borrowed str so it can be compared with Ok of the string apple. If the target vendor is Apple, the cc crate compiles the C file into a static library named orbital_ffi_apple_log, which Cargo links into the crate.

The platform_log module of the crate presumably calls into that C code on iOS and macOS, but that is defined elsewhere. Targets that are not Apple skip the compile step, so Android and desktop builds need no C compiler for this file.

```mermaid
flowchart LR
A[build.rs] --> B[Check target vendor]
B -->|apple| C[cc compiles apple_log.c]
B -->|other| D[Nothing]
```
