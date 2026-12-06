## What this file is for
Lines: 1-52

This file parses the os grant entries that appear in the app and orbital brackets of a .lolo program, plus the app's deployment map. Grants declare what the program may touch on the host: files, commands, network targets, environment variables, standard streams, devices, memory, GPU, kernel calls, foreign functions and credentials. One value grammar serves both brackets. The file is part of the parser module of orbital-lolo and adds methods to Parser.

The imports bring a long list of grant types from orbital_core_base::os_grants. Two constants name the allowed keys, GRANT_KEYS, and the error code, ENTRY_INVALID. A third lists the anchor words exe, exe-dir, cwd and env.

The helper words is generic over T with the bound Copy. It takes a table slice and a closure, impl Fn(T) -> &'static str, and returns the names as a vector. A trait bound such as Copy lets the code copy table items out of a borrowed slice without cloning.

parse_grant_value is the dispatcher. It matches on the key and calls the proper parser, writing into a mutable OsGrants. The final arm uses unreachable! because GRANT_KEYS is expected to cover every key.

```mermaid
flowchart LR
A[parse_grant_value] --> B[parse_fs_grants]
A --> C[parse_net_grants]
A --> D[parse_exec_grants]
A --> E[parse_grant_words]
A --> F[6 more parsers]
```

## Anchors and word lists
Lines: 53-122

at_anchor checks whether the next token is an identifier that, after language canonicalization with canon_any, is one of the anchor words. parse_anchor reads one through parse_option_word and builds the GrantAnchor enum: Exe, ExeDir, Cwd, or Env with a name. Returning the match as the value of Ok(...) is a compact way to build the result.

parse_grant_words_or_word accepts either a bracketed list or a single bare word. Its generic parameter T and its closure bound impl Fn(T) -> &'static str + Copy appear again in later helpers; the Copy bound on the closure lets the code pass it down more than once.

parse_fs_grants reads a brace block of entries. An entry begins with an optional anchor, then a quoted glob, a colon, and a list of modes. The code splits into an anchored case, pushed on grants.anchored.fs, and a plain case, pushed on grants.fs. Every entry loop follows the same shape: skip newlines, stop at the closing brace, parse an entry, skip an optional comma.

## Target-keyed grants
Lines: 123-365

parse_dev_grants, parse_kernel_grants, parse_mem_grants and parse_gpu_grants share one pattern. Each target is a quoted string, which the code gets with let-else on the token kind, returning InvalidOptionValue with an explanatory message otherwise. A repeated target returns DuplicateOption. After a colon, a list of kinds is read from the closed set, such as DevKind::ALL, and a grant record is pushed. The gpu parser also checks the target with gpu_target and requires at least one kind.

parse_ffi_grants handles a nested map from library to symbols to signatures. A closure named invalid builds the shared error. Symbols may be identifiers or strings, duplicates are refused for libraries and symbols, and each signature string is validated by parse_ffi_signature from core. The author gets the error at parse time rather than when the library loads.

parse_kv_grants maps a store name, an identifier or string, to modes in a map, with a duplicate check using contains_key and insert.

## Exec and net grants
Lines: 366-449

parse_exec_grants reads a bracketed list where each item is either an anchor with an optional path string, stored in grants.anchored.exec, or a plain command string.

parse_net_part parses one half of an anchored target: an anchor, an integer port, or a quoted string. The result is a NetPart enum with Anchor and Literal variants.

parse_net_grants reads entries of two shapes. If a comma follows the first part, the entry is an anchored host and port pair. Otherwise the first part must be a literal, which let-else enforces, and the entry is a plain NetGrant. A lone anchor as a net target is refused with a message that explains the correct form.

## Words and deployment
Lines: 450-543

parse_grant_word reads one word from a closed set, spelled in any installed language. It collects the allowed words, asks parse_option_word, which is defined elsewhere, for the chosen word, then finds the matching table entry with iter, copied and find. ok_or turns a missing match into an InvalidOptionValue error listing the allowed words. parse_grant_words loops over a bracketed list of such words.

parse_deployment is crate-visible. It reads a brace block that maps a unit name to a list of orbital names, keeping source order in a vector of pairs, and refuses a repeated unit.

```mermaid
sequenceDiagram
participant P as parse_grant_words
participant W as parse_grant_word
participant O as parse_option_word
P->>W: key and table
W->>O: allowed words
O->>W: chosen word
W->>P: table entry
```

## The tests
Lines: 544-788

The test module uses parse_str and format_program. Each grant kind has a test that parses a small program, checks the typed record, formats it back and parses the output again to prove a round trip. Edge cases in the tests include unknown kinds, a target named twice, an unquoted target, bad ffi signatures, and anchored grants. The anchored test shows the exact records produced for exec, fs and net, and a test shows that a lone anchor as a net target is refused. The last test shows that credentials declared as admin are allowed, and that undeclared credentials grant nothing.

## How the crate uses it
Lines: 788-788

The app and orbital bracket parsers in the parent module call parse_grant_value for each key found in GRANT_KEYS, and the app bracket calls parse_deployment. The code that checks a program against the grants, and the formatter that prints them back, are defined elsewhere.
