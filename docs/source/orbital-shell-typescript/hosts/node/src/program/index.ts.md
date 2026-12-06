## What this file is for
Lines: 1-69
This file is the host side of the language trio's server effects: behavior catalog, describe, source, resolve and dependencies, and program read, print, eval and the others. The header calls it a thin caller. It runs the installed orb binary from the project directory and parses the JSON it prints, and it re-implements none of the resolution, reflection, printing or validation, which belong to orb. Both execution paths call this module.

The imports are child process functions, file helpers, zod, a logger, and many decoders and types from the core kernel-wire module, plus the Zod schemas and helpers from core and shell-runtime types. It imports the workspace host accessors from the sibling workspace-host file and re-exports them on line 67 with an export list that mixes values and types, the types marked with the type keyword. A module-level logger is created with createLogger.

## Running orb and reading its answer
Lines: 70-155
ProgramHostOptions says where orb runs: a readonly cwd and an optional orbBin. OrbRun holds stdout, stderr and an exit code. runOrb wraps execFile in a Promise. The callback computes a code, 0 on no error, the error's numeric code if it has one, else 1, logs a warning for a non-zero code, and resolves, never rejects. Resolving with a result record rather than rejecting is how this file keeps process failure as data. A very large maxBuffer is set. runOrbSync does the same with spawnSync for callers that cannot await.

SafeParser is a small generic interface describing any object with safeParse, so zod schemas and the hand-written ProgramParser fit the same slot. ProgramParser wraps core's parseProgram in a try and catch and returns a success or failure shape. parseJson fails with a message that includes the exit code and stderr, or the parse error. decodeJson does the same with a decoder function generated from the Rust type that prints the output. issueOf maps a validator finding to a ProgramValidationIssue using conditional spreads for the optional line and column.

withTempFile writes content into a new temporary directory, runs a callback with the path, and removes the directory in finally. withProjectFile writes a hidden random-named file in the project root so relative imports stay inside orb's base path.

```mermaid
flowchart LR
A[Effect call] --> B[runOrb]
B --> C[orb binary]
C --> D[stdout JSON]
D --> E[parseJson]
D --> F[decodeJson]
```

## Behavior effects and program read and print
Lines: 156-274
behaviorCatalog builds orb arguments from the scope, adding exposure flags with flatMap and a no-traits flag, and parses the result with an array schema. behaviorCatalogSync does the same synchronously. behaviorDescribe has two overload signatures and one implementation: overloads let one function give different return types for different argument types. It uses the in operator to tell a trait value from an orbital or behavior target.

booleanOptions is generic over a union of key names K. It checks that an options object only has known keys with boolean values, and returns either the options or an error string, a union used as a poor man's result type. behaviorSource, programRead and programPrint call orb emit or behaviors source through temp files. programReadOutcome turns a failure into an effect outcome that carries validator issues, by rerunning validate with deny-warnings. programInspectOutcome validates untyped options by hand before running orb with inspect flags.

The types ProgramOsGrantsReport and ProgramProveReport are aliases, and ProgramCallContext is a Pick of the service call context. workspaceAccessError protects another user's workspace: for a specifier that starts with a dot slash and resolves inside the installed workspace root, only the owner whose encoded principal equals the first path segment may read it.

## Validate, prove, os grants and eval
Lines: 275-406
ProgramEvalOptions extends ProgramHostOptions with an optional workspace, prior program and final flag. ProgramEvalResult and StampedValidation are discriminated unions on ok. A regular expression PROGRAM_NAME limits program names to file-safe characters.

stampAndValidate is the one validation call behind eval and validate. It checks the name, writes the program, runs orb stamp, keeping ids from a prior version when given, and runs orb validate with json and deny-warnings, plus final when asked. The program is valid only with no errors and no warnings. programValidate wraps it in a temporary directory removed in finally. programProve and programOsGrants accept a program value or a path, using the in operator on the target, and ask orb, since the prover and the grant check belong to the kernel.

programEval validates, re-parses the stamped file, and writes it either into a workspace or into the project orbitals folder. For a workspace it needs an installed host and a signed-in principal, opens the workspace, checks the directory is inside the project with relative, writes the file and snapshots it. It returns the behavior specifier and the list of traits, found by nested flatMap with property checks.

```mermaid
sequenceDiagram
Caller->>programEval: program
programEval->>orb: stamp
programEval->>orb: validate
orb->>programEval: report
programEval->>Workspace: write and snapshot
```

## Compose, resolve, dependencies and step
Lines: 407-565
programCompose writes each program to a scratch folder and passes them with flags to orb compose. behaviorFile finds the file a behavior names, either relative to the project or from the last line of orb behaviors which, matched by a regular expression. programResolve, programResolveSchema and behaviorResolve call orb resolve.

installedBehaviorIndex walks the discovered behavior packages, gives each a tier by package name, and builds a Map of behavior name to tier, prefix and pattern. behaviorDependencies then walks the import graph breadth first: a frontier of names is loaded in parallel with Promise.all, new imports form the next frontier, and a Map records what was loaded. dependencyGraphOf from core assembles the answer from three lookup callbacks.

StepRequestSchema is a zod object annotated as z.ZodType of StepRequest, so the compiler checks the schema matches the type. programStep builds step records, running orb execute with played output, and decodePlayedOutput decodes either a refusal or an array of played steps. The file also defines small helpers: fail, issuesOf and programArg.

## The effect dispatcher
Lines: 566-753
runProgramEffect is the single entry the rest of the host calls. Its header explains argument validation has one owner here, and failures come back as data, never thrown. A switch over the ProgramEffectName union handles each effect: it validates positional arguments with schemas or manual checks, rejects unknown option keys, applies the workspace access check for the behavior effects, calls the matching function and wraps the result as ok true.

The compose case loops over option keys with if and else if branches, and the validate, prove, os-grants and eval cases do likewise. A try and catch around the whole switch turns any thrown error into a failure outcome.

```mermaid
flowchart LR
A[runProgramEffect] --> B[Validate args]
B --> C[behavior effects]
B --> D[program effects]
C --> E[ProgramEffectOutcome]
D --> E
```

## How the crate uses it
Lines: 753-753
createProgramHandlers calls runProgramEffect as the programEffect handler, the kernel workspace host installs through the workspace re-exports, and the package index re-exports this file. Outcome and effect types are defined in shell-runtime.
