## What this file is for
Lines: 1-25
This is a Node script, written as an ES module, that checks a packaged shell the way a user would receive it. The header names the gap it closes, G-ORB-240. The kernel's shell_template lookup falls back to the compile-time source templates, and those still exist on the build runner, so a package missing its templates could pass by accident. The script runs the packaged binary from a copy outside the source tree, moves the source templates and renderers aside while it runs, and then runs a control that must fail.

The imports are Node built-ins: spawnSync to run a child process, fs, os, path and createHash. The args function parses flag and value pairs from argv. It walks two items at a time, strips the two leading dashes from each flag with slice, throws on a malformed pair, and then demands that package, binary, repo and request were all given.

## Helpers
Lines: 27-58
runGenerate runs the binary with the generate subcommand and an output folder, feeding the request text on standard input. It copies process.env with object spread and deletes ORBITAL_SHELLS_DIR so the run cannot find shells through that override. spawnSync is the blocking child-process call, and encoding utf8 returns strings instead of buffers.

entries lists a directory in sorted order for stable comparisons. templateDirs lists the package's templates folder, keeping directories and skipping any whose name begins with almadar-renderers-, which are renderer packs. withSourceAside takes a callback named body. It renames the repo's templates and renderers folders to a suffixed name, runs the callback and, in a finally block, renames them back in reverse order. A finally block runs whether or not the callback throws, so the source tree is always restored.

```mermaid
flowchart LR
A[args] --> B[Copy package]
B --> C[withSourceAside]
C --> D[runGenerate]
D --> E[Control run]
```

## The main flow
Lines: 60-107
The top level code parses the arguments, makes a temp working directory with mkdtempSync, and copies the package there with cpSync. It reads the request and finds the template folders, throwing if there are none. For the Android shell binary it also checks the native GPU bundle: it reads contract.json and manifest.json, loads the arm64 library, and compares versions, the ABI, the feature set, the ELF magic bytes, the machine field value 183 which means AArch64, and the sha256 of the library. Any mismatch throws one error.

Then withSourceAside runs the real check. It runs generate and records a failure string if the exit status is not zero. It collects the produced output names in a Set and keeps each template whose entries all appear in the output with every, which is the proof that a packaged template landed. If none landed it reports that. Then it deletes the packaged templates and runs a control generate. If that control succeeds, a source-tree fallback is masking the check, which is a failure, and otherwise the script prints that the control failed as it must.

## How it is used
Lines: 109-113
The script removes the work folder and, if a failure was recorded, prints it to standard error and exits with status 1. A release pipeline can use that exit code as a gate. Which pipeline step calls it, and with which package path, is defined elsewhere. The sibling script package-program builds the layout this one checks.

```mermaid
stateDiagram-v2
[*] --> Packaged
Packaged --> Landed : generate copies a template
Landed --> Controlled : templates removed
Controlled --> Pass : control run fails
Controlled --> Fail : control run succeeds
Packaged --> Fail : nothing landed
```
