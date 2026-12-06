## What this script is for
Lines: 1-33
This is a Node script that builds the generic web client which the orb serve command hands out. The client comes from the almadar-shell template and is built once, with the ALMADAR_GENERIC_CLIENT variable set, into a templates folder that ships beside the shell binary. Each program's own files are served next to it at run time.

The header comment lists three ways to call it: with released packages from the template lockfile, with a workspace root so the monorepo sources are linked, and with a profiling flag that leaves the build unminified and requires an explicit output folder. The imports are node modules in ESM form: child_process, fs, os, path and url. The repo path is found from import.meta.url, because an ES module has no dirname variable.

A small closure named flag finds a command-line option and returns the value after it, or undefined. It sets out, workspace and profiling. A guard throws if profiling is used without an out folder, so an unminified build can never overwrite the shipped one.

## Workspace packages and the run helper
Lines: 34-54
WORKSPACE_PACKAGES maps each @almadar package name to its folder in the monorepo. These are used in workspace mode to replace the released versions with links to local sources. The run helper wraps execFileSync with inherited standard streams, a merged environment and a shell on Windows, because pnpm is a cmd shim there.

In workspace mode the script first runs the dev binary orb-dev with the tailwind-content command, which rewrites the template's content list from the behaviors resolved from the workspace. The comment says a release build uses the committed list instead.

## The build in a scratch copy
Lines: 55-92
The script names a staging folder and a retired folder after the output folder and the process id, so concurrent runs do not collide, and removes any leftovers. It copies the template into a fresh temp directory with cpSync, skipping node_modules, dist and .turbo through a filter callback.

In release mode it installs with a frozen lockfile. In workspace mode it reads the package.json, adds a link override for each workspace package after checking the folder exists, rewrites the manifest, and installs without the frozen flag and without scripts, so only linked packages re-resolve. Then it type checks with tsc and runs vite build into the staging folder, with the generic-client variable and a larger memory limit.

The swap is the careful part: if the old output exists it is renamed to the retired name, then staging is renamed to the output, so readers such as the launchpad service never see a half-built directory. A try and finally block removes the scratch, staging and retired folders whatever happens, with retries for slow file systems.

```mermaid
flowchart LR
A[Copy template] --> B[pnpm install]
B --> C[tsc check]
C --> D[vite build]
D --> E[Swap by rename]
```

Other scripts in the tooling folder, such as the program packager named in the header, call this script to produce the client that is then shipped.
