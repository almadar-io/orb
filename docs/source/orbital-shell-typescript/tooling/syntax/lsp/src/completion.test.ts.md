## What this test file is for
Lines: 1-35
This vitest file tests the completion module of the language server. The imports are vitest, execFileSync, fs, os and path, the CompletionItemKind enum from vscode-languageserver, and four functions from the completion source: byteOffsetOf, parseCompleteOutput, toCompletionItems and completeArgs.

The first block tests byteOffsetOf. It checks that the function counts UTF-8 bytes up to a UTF-16 offset, with an ASCII string and a string containing guillemets. Edge cases cover a surrogate pair, which is two UTF-16 units and four bytes, and an offset past the end, which clamps. The second block tests parseCompleteOutput on a valid JSON answer, and shows that bad output is refused and not guessed: invalid JSON, a missing candidates list, and an unknown kind all throw, with message patterns checked by a regular expression.

```mermaid
flowchart LR
A[byteOffsetOf] --> B[completeArgs]
C[parseCompleteOutput] --> D[toCompletionItems]
```

## Items, arguments and the real orb
Lines: 36-74
The toCompletionItems tests build a result and check that the typed prefix is replaced by a text edit, that the orb order is kept through a sortText that sorts in the same order, and that kinds map to the editor kinds. An edge case uses an empty prefix, which inserts at the cursor, and a prefix with an astral character to show the range counts UTF-16 units. The completeArgs test expects the argument list complete, stdin, offset and the number.

The last block uses describe.skipIf to run only when the orb binary exists. The path comes from the ORB_BIN variable or the home bin folder orb-dev. The test runs the real binary with a partial keyword as input and checks that orbital appears among the labels and replaces the typed prefix. This ties the pure functions to the real command. The test file is only read by the test runner.
