## What this test file is for
Lines: 1-35
This vitest file covers the language server's pure helpers and its integration with the orb command. It imports jsonPathToPosition, diagnosticFor, resolveOrbBinary, the severity enum, and node child_process, path, fs and os. ROOT is the repository root computed from the test's directory, and LSP_ROOT is the package folder. The comment explains that running npx with that folder as working directory makes it find the orb package locally and avoid a slow registry lookup.

## jsonPathToPosition tests
Lines: 17-66
A small JSON document is held in a template literal. Six tests check the line of an empty path, a top-level key, a key holding an array, an array index, a nested key and a deeply nested key through two arrays. The expected line numbers show the cursor ends on the line of the requested key or element.

## resolveOrbBinary tests
Lines: 67-153
writeFakeExecutable creates a shell script with mode 0o755. The describe block saves the PATH and ORB_BIN environment variables, uses a setup function to build a temporary home and bin folder, and an afterEach hook restores the environment and removes the temp directory, so tests do not leak state. Object.fromEntries builds the saved map.

The cases check the editor setting wins over what core would find, the environment variable wins over the editor setting, a missing configured path is refused by name with a logged warning and not skipped, the package installed in the workspace is used with the core strategy, and a binary on PATH is deliberately not picked up. The last case checks that a null result carries a reason. Logging goes through an injected logger that pushes into an array, a simple way to test side effects.

```mermaid
flowchart LR
A[ORB_BIN env] --> B[Editor orbBin]
B --> C[Workspace package]
C --> D[null and warning]
```

## CLI integration tests
Lines: 154-248
runValidate calls npx with the orb package, validate and the JSON flag, with a thirty second timeout. The tests check that a valid schema reports valid true with no errors, that a guards schema produces warnings each with a code, a path and a message, that a bad JSON schema gives errors, and that a warning path maps to a line inside the file. The invalid tests write a temporary file and delete it in a finally block. A .lolo parse error is expected to have the code LOLO_PARSE_ERROR and a path of the form input, line and column, which the server parses with its own regular expression and does not send through the JSON path function.

## diagnosticFor tests
Lines: 249-273
Three tests show that a reported span becomes an exact range with one subtracted from each number and a combined message with the suggestion, that an approximate span lowers the severity to hint, and that a finding with no span keeps its severity and takes its position from the path, ending at the end of that line. The functions under test are in the sibling files, and the server itself is in server.ts.
