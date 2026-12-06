## What this file is for
Lines: 1-39

This file turns the TypeScript shell into a program that speaks the shell protocol, so the orb tool can run it as a separate process. It is the TypeScript counterpart of the chrome shell's shell_program file. TypeScriptProgram is a unit struct, and the later impl block makes it a ShellProgram.

Six constants name the options the shell accepts: schemaLanguage, devLogs, backendUrl, projectPatterns, host and typeProjection. Using named constants means each spelling exists once and the describe output and the option readers cannot drift.

The helper option builds a ShellOption from a name, description, optional list of allowed values and optional default. It uses Option map twice, once to convert a slice of strs to owned Strings and once with the path-form str::to_string, which passes a function name where a closure would otherwise be written.

string_option has an explicit lifetime a: it returns Result of an Option of a borrowed str, tied to the request. It matches on the option value: missing gives Ok None, a JSON string gives Ok Some, and any other JSON value gives a ShellFailure with CODE_BAD_REQUEST. The three-way return type separates absent from invalid.

## Project patterns and the backend URL
Lines: 41-93

component_mappings reads a project's patterns.json value. The question mark inside a function that returns Option ends early with None if there is no patterns object. It iterates the map, builds ExtraComponentMapping from each definition, with the component name falling back to kebab_to_pascal of the pattern name and the category falling back to display, then collects into a HashMap. The last line uses then_some to return None for an empty map.

NO_SERVER is a pub const meaning the client runs wholly in the browser. write_backend_url writes either VITE_SERVER or VITE_API_URL through write_env_line. That function reads an existing .env if any, replaces a line with the same key, or appends a commented line, preserving every other line. It returns std io Result, with question marks for early return.

```mermaid
flowchart LR
A[write_backend_url] --> B[write_env_line]
B --> C[env file]
D[component_mappings] --> E[ExtraComponentMapping]
```

## The ShellProgram implementation
Lines: 95-155

describe returns a ShellDescription with the name typescript, the version from the compile-time CARGO_PKG_VERSION, the single supported IR version range, flags saying it needs the resolved and served programs, the list of options, and the web client path.

language_problem calls language_ready with the preflight function from orbital_core_eval. generate first checks the language data, the served program and builds the backend, then writes the project with write_project and the Express shell. A local closure named failed builds a ShellFailure from an io error. If the request has a source path and the resolved program names a public directory, it copies the folder into packages/client/public. A given backend URL is written to .env. The response lists written file paths, warnings and next steps.

emit imports the Backend trait anonymously with use Backend as underscore, which brings its methods into scope without a name, and returns the generated output in memory without writing files.

```mermaid
sequenceDiagram
participant O as orb
participant T as TypeScriptProgram
participant W as write_project
O->>T: generate
T->>T: language_ready and served_ready
T->>W: module and backend
W-->>T: files
T-->>O: GenerateResponse
```

## Readiness checks and the backend
Lines: 157-209

language_ready takes a closure of type impl FnOnce returning a Result, calls it, and converts a LanguageDataError into a ShellFailure with its code and text. Passing the function as a parameter makes it testable with fake failures. served_ready refuses a full or server generate when no served program was sent, comparing the write mode against ShellMode Client.

backend turns request options into a TypeScriptBackend. devLogs must be the string true or false, host must be kernel since the generated handlers are retired, and typeProjection maps wire or hostInput to the TypeProjection enum. It also checks every named type: a dotted name must have valid declaration identifiers in each part, and none may collide with the generated schema module binding. Finally it builds the struct with the dots-and-default syntax, filling the remaining fields from Default.

## Tests
Lines: 211-445

The tests cover pattern mappings, writing .env, option validation, language failures, template package manifests having no retired packages, the server template running the served program on the Node host, and type projection output for dates and maps. Tests write to a temporary directory named with the process id and remove it afterward.

## How the crate uses it
Lines: 445-445

lib.rs declares this module pub. A binary, defined elsewhere, runs it through the shell protocol. The TypeScriptBackend, express_shell and the writers it calls are defined in other files of the crate and in the core base crate.
