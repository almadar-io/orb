## What this file is for
Lines: 1-31
This file is the native program host of the orb command line. The header comment says it answers the language's server effects: program read, print and validate, and behavior catalog, describe, source and resolve. It does this by implementing the kernel's SubstrateHandler trait with plain functions, in process. The comment names a JavaScript twin in the runtime package that reaches the same answers by calling orb commands, so each answer here must equal what the matching command prints.

ProgramHost is a unit struct with no fields, visible to the whole crate. The failure function builds a SubstrateFailure, the error type the kernel expects from a host, out of any value that converts into a String. The parameter type impl Into<String> is a trait bound in argument position, so callers can pass a literal or a formatted String. The helpers parsed_text and parsed parse program text with parse_schema_auto and wrap errors with anyhow, the crate's general-purpose error type. map_err swaps the error type of a Result without touching the Ok side.

```mermaid
flowchart LR
A[ProgramHost] --> B[SubstrateHandler]
A --> C[failure]
A --> D[parsed]
```

## Printing programs
Lines: 33-261
PrintTarget and PrintFormat are enums that derive clap's ValueEnum, so a request word like lolo or markdown can be parsed into a variant. PrintRequest is a plain struct holding every option of one emit request, most of them Option values. Printed collects stdout and stderr text in two Strings. Its note method adds a line to stderr, and its write method either writes a file or appends to stdout, adding a final newline if missing.

PrintRequest::print reads the source file and matches on the target, one arm per variant, so adding a target forces this match to change. print_orb finds a prior output file, if one exists, and parses it through a chain of Option adapters: filter, and_then and ok. The prior program anchors identity reuse, and the new program is written as canonical JSON. When the program declares locales and an output file is named, the code copies each locale catalog beside the output.

print_manifest builds a sandbox manifest per deployment unit. It resolves the program, takes a SHA-256 digest of the canonical text, and optionally signs with a seed read from a key file. It refuses mixed options through anyhow::bail, which returns an error at once. print_code compiles the schema and calls a shell program to emit TypeScript or Python files, selects files with generated::select, and picks an output format by matching a tuple of the requested format and the output file extension. print_map writes a version 3 source map either beside the output or inline as a base64 comment, using the base64 Engine trait.

```mermaid
flowchart LR
A[PrintRequest] --> B[print_orb]
A --> C[print_manifest]
A --> D[print_code]
D --> E[print_map]
A --> F[Printed]
```

## Formatting, stamping and package discovery
Lines: 263-372
formatted_text detects whether the text is lolo or orb JSON. For lolo it parses and formats the authored syntax tree, which keeps comments. For JSON it parses and re-prints with sorted keys through canonical_json. The result is an enum match that returns a String from either arm.

stamped_json loads a program, mints identities through stamp_schema_identity, with an optional prior program that keeps ids stable, and optionally resolves cross-file id edges through an ExternalOrbitalLoader. It defines a closure named load that is used twice, which shows that closures can capture nothing and still be reused. discover_packages finds installed behavior packages for a directory plus the user store, and which resolves a behavior name to a file and an owning package, returning a Result inside a Result so a refusal can be told apart from a failure.

UreqFetcher implements the sidecar fetcher trait with the ureq HTTP client, using timeouts and turning errors into short strings that never contain the URL, because the URL is a capability token. VectorsPlace and vectors_place describe where a vectors snapshot sits relative to a fixed anchor. real is a closure that canonicalizes a path or falls back to the original, and strip_prefix proves containment. resolve_vectors returns the path of the vectors file, downloading and verifying it first if the lock says it is a cached sidecar.

## Resolved values and reads
Lines: 373-530
resolved_value returns the resolved program and each lazy child as a kernel Value. It builds Vec results with iterator chains and collects into anyhow::Result<Vec<_>>, which stops at the first error. std::iter::once chained with other iterators makes one list of the root and its children. effect_placements_value computes where the kernel runs each server call by building a Residence from every entity, and returns a map from call key to site.

resolved_program returns the typed result. It uses Arc::try_unwrap to take the schema out of a shared handle when this is the only owner, and clones it otherwise. Resolution adds await renders unless the program was read as it is, which is the EXEC-LOAD-1 rule named in the comments. referenced_program parses a file, resolves it with a session that records references, and returns the unresolved value with the reference answer.

ResolvedRead is a small result struct. resolved_read returns early when a program already carries the resolved stamp, checking the stamp with check_resolved_mark. Otherwise it resolves, optionally writes the file and its lazy children, and refuses a program with lazy imports when no output directory exists. The remaining helpers convert between serde_json values and kernel values, and release_transients asks the allocator to return freed pages.

## Option parsing and print source
Lines: 531-780
read_modes lists which program read modes an options value turns on, with an array iterated and filtered. option_flag reads one boolean option. The Options struct borrows a map and an operation name, with a lifetime parameter that ties both references to the same input. Its methods text, flag, number, path, absolute and choice each read one key, check its type and return a SubstrateFailure on a wrong type. only refuses any key outside an allowed list, so unknown options never pass silently. choice is generic over T: clap::ValueEnum, so any enum with that derive can be read by name.

PrintSource handles the form of program print that formats authored lolo text, with optional node or nodes paths. Scratch is a temporary directory that implements Drop, so it deletes itself when it goes out of scope, which is the language's way of tying cleanup to ownership. Its name uses a static AtomicU64 counter and the process id. program_name_ok checks a name with iterator adapters.

program_value_arg and program_arg check that an argument is an object with a name and orbitals. Checked holds the verdict of stamping and validating, and stamp_and_validate writes the program to a scratch folder, stamps it, runs the validation report, and treats warnings as failure. It refuses the retired final option.

```mermaid
classDiagram
Options --> SubstrateFailure : errors
PrintSource --> Options : reads
Scratch --> Checked : feeds
Checked --> SubstrateFailure : refusal
```

## Web client and generate arguments
Lines: 781-900
copy_web_client copies the prebuilt web client of the TypeScript shell into the output folder. It defines a nested recursive function copy that walks a directory with read_dir. It checks first that an index.html and a client.json exist, removes an earlier copy so stale hashed assets do not remain, then copies the shell client and the program's public files over it. The result of a chain of and_then calls is mapped to one error message.

GenerateArgs holds a checked program eval generate request: absolute paths, the shell and mode enums from the crate root, and optional frontend, backend, renderer and patterns. generate_args reads each key through Options, demands absolute paths, and requires a shell. unwrap_or_default relies on the Default derive of ShellMode and HostArg.

## Generating in a child process
Lines: 901-1097
generate_in_process builds a CompileRequest from the arguments and runs compile_run, then optionally copies the web client. generate_child is the entry for the hidden __generate command from the crate root: it parses JSON options and answers a JSON object with either an answer or an error key. generate_in_child starts a copy of the same executable with std::process::Command, writes the options to its stdin, reads its stdout, and turns the reply back into a Result. The comment says the reason is memory: a whole program is resolved and compiled more than once, and the fragmented heap ends with the child, not with a long-lived server.

The rest of this part is replay support. resolve_program and resolve_parsed resolve a program the way a cascade runs it. resolve_with_step_config applies knob values from steps over a trait's defaults. resolve_for_replay resolves against a copy of the program while reading locale catalogs from beside the original source. without_store_drivers clears the store of the schema and of every entity so a memory replay never reaches a declared driver.

run_cascade replays steps. It either boots a live host, an orbital_shell_rust Host with a ProgramHost as its substrate, or builds a plain RuntimeKernel with an in-memory cache. The kernel is chosen with a match on an Option, and a binding declared before the match lets a reference outlive the arm. A closure passed to play_steps dispatches each step. settle_open_calls waits for open keyed calls, using an mpsc channel and a timer thread to cut the wait off.

```mermaid
sequenceDiagram
Server->>generate_in_child: options
generate_in_child->>Child orb: spawn __generate
Child orb->>generate_in_process: compile
Child orb-->>generate_in_child: answer or error
```

## The ProgramHost operations
Lines: 1098-1349
A first impl block for ProgramHost holds the operations as associated functions. prove returns every spec proposition the program cannot be proved to keep. It reads the program either from an argument or from a file path, with two bindings declared before the if so each branch can fill one and the other stays unset. The proof comes from orbital_core::proof. os_grants checks the static os grants and answers typed findings.

validation_report reads a path, rejects unknown keys, parses a list of findings from std lint programs, and calls the shared validation report. The flag closure used inside shows a small closure that returns a Result. read_resolved handles program read with the resolve option, reading either a resolved value, or the text and program fields, with placements only for the text-false form. read_stamped and read_references answer stamp and references reads.

print_target parses a request into a PrintRequest and either prints it or, when inspectSource is given, calls program_inspect::inspect. It uses Option::zip to pair a sign key and a key id. eval_generate checks the arguments and then runs the generate in a child.

## Reads, behaviors and catalog
Lines: 1351-1612
read lowers program text. It writes the text to a scratch file and lowers it with orb_value. If lowering fails it runs the validation report to turn the failure into a list of findings, and returns a SubstrateFailure that carries them. print converts a program back to lolo. validate calls stamp_and_validate after parsing options, with one match on key and value tuples.

describe_target turns a value into a DescribeTarget by matching on a tuple of three options, which shows how pattern matching handles combined cases. catalog builds rows from registry folders, with traits and texts optional, and chooses a cheaper header depth when nothing needs the lowered program. Each row becomes a JSON entry through json!, a macro that builds serde_json values from literal syntax. describe answers a behavior description, or a summary. packages lists installed behavior packages with the place of their vectors. source answers the behavior program or its file text. resolve_behavior and resolve_lazy_behavior resolve a behavior or one lazy page, mapping a missing page to a not-found guest failure.

## Lazy reads, imports and dependencies
Lines: 1614-1800
resolved_behavior_program resolves a file, adds client metadata and, when the program uses lazy imports, a lazySource naming the behavior. LazyRead is an enum with NotFound and Failed variants, and the Display impl writes a message for each. It lets callers match on the reason a lazy page failed. resolved_lazy_program reads one lazy page and normalizes function shapes. with_client_metadata adds the client program metadata under a _metadata key using the entry API, which inserts a default only if the key is missing.

imported_behaviors lists each uses entry once per behavior, taking the last path segment as the behavior name. The second impl block begins with dependencies. It walks imports breadth first with a VecDeque queue, resolves each behavior through the loader, assigns it a layer, either primitive, std, io or unknown, and records its own imports. The visited map is checked with contains_key so a behavior is processed once.

## Eval and step
Lines: 1801-2064
eval stamps and validates a program, then writes it into the project's orbitals folder and answers its behavior reference and trait names. It parses options in the same way as validate, and a workspace option is refused with a typed error because no workspace host exists here. If findings exist, it fails with a SubstrateFailure that lists them.

step plays requests against a program in one kernel run. It first checks every request key by key: a trait and event, a from state in the typed form, and the types of entity, identity, settleMs, config, credentials, now and answers. A retired viewer key is refused. The closure step_of builds a step value, taking fields out of the request when raw mode never reads them again, which is a move instead of a copy. It then writes the program to a scratch file, reads options such as live, store, cost, render and renderProps, runs run_cascade, and either returns the raw report or builds typed PlayedStep values. When render is requested, each step gets render facts from the render probe on the desktop target.

## Compose and dispatch
Lines: 2066-2280
LAYOUT_STRATEGIES and COMPOSE_OPTION_KEYS are constant arrays. compose combines programs into one app. It validates each option by key, collects lazy programs and the lazy source from the input programs, refuses conflicts between two programs, and calls compose_programs from the compiler with a closure that loads behavior sources. Value::Object results get lazyPrograms and lazySource added back.

releases_after names the operations that build whole programs. The impl of SubstrateHandler for ProgramHost has a run method that calls run_op and then releases memory for those operations, and a resolved_program method for program open. run_op is a long match on the operation name. Match guards, written with if, choose between modes of the same name, such as program read with inspect, embeds, findings, resolve, references or stamp, and behavior resolve with expects, path or lazy. Unknown names fall to a final arm that reports the operation is not answered here.

```mermaid
flowchart LR
A[run] --> B[run_op]
B --> C[program ops]
B --> D[behavior ops]
A --> E[release memory]
```

## Tests for reading and resolving
Lines: 2282-2700
The test module begins with a test that checks releases_after, and then defines a small NOTE lolo program used throughout. orb_text and json are small helpers. The first tests check that program read keeps the author's key order, that it lowers to the same program orb emit prints, that embeds lists inline embeds, and that resolve answers what orb resolve prints.

Further tests cover the loadedResolved flag, the programPath and where files are written, text false with and without output, a lazy list without text, placements for a program/self call that the kernel places elsewhere, refusal of a resolved file of another type contract, and equality between the typed and value forms of the resolved program. Each uses tempfile directories, which clean up on drop. Control tests state the contrasting case, and the tests register the source lowerer first because the loader needs it.

## Tests for references, proofs and grants
Lines: 2701-3000
These tests build orb programs from JSON strings. The references tests check that program read with references returns the unresolved program, each uses, trait or orbital reference with its declaration address, and each imported file once even when two references name it. The prover tests use a helper prover_program that builds an order program with an invariant, then check that a counterexample is reported as violated, an undecidable atom as unproved with a reason, and a proved or absent proposition as no finding. A test also compares serialized with the older JSON round trip, to prove that both give the same key order.

## Tests for os grants and print
Lines: 3001-3300
The os grants tests check missing, unused, computed-target and config-fed findings for the written and final passes, and that a path option reads a file and unknown options are refused. Further tests check read with findings, which surfaces warnings the lowered program loses, and relative paths being refused. The print tests compare program print with a target against what orb emit prints for orb and lolo, check that an output file is written and nothing printed, and check refusals for relative paths, unknown targets and halves of a key pair. The stamp tests compare stamp output with stamped_json, and the web client tests check that nested assets are copied and that an earlier build's assets are cleared.

## Tests for generate, step and validate
Lines: 3301-3600
Generate refusals are tested for relative paths, unknown options, a missing shell and an unknown shell or renderer. Step tests check that a raw report equals what run_cascade returns, that cost must be a boolean and is absent without a counting allocator, and that a typed step still needs its from state. Resolve tests compare behavior resolve with path and expects against which and reflect::expectations. Validation tests check that the report equals the orb validate output, that std lint findings join errors or warnings with a position and closed value sets, that entity and field members carry through, and that a lint error keeps the compile step from restating it. Print tests check that comments survive formatting and that node and nodes paths work.

## Tests for behaviors, packages and compose
Lines: 3601-3900
These tests compare the behavior operations with the behaviors commands: source, describe with and without a summary, resolve, catalog rows with no vectors, and header rows against program rows. They check that a resolved behavior carries client metadata and keeps metadata it already had. The packages tests write fake packages and a fake core into a temp directory to check vectors_place for node-modules, sidecars and outside anchors, including a symlinked package. The compose tests check that lazy programs and lazy sources are kept, and that two programs naming different ones are refused. One test compares the option keys the code runs with the keys the operator table declares, so the two cannot drift.

## Tests for eval and step cascades
Lines: 3901-4200
The eval test writes a valid program into a temp project and checks that an invalid one is refused with findings. The step tests play a transition and check dependencies for a program that uses std-retry, ensures verdicts held, broken and inconclusive, rendering only when asked, the render probe resolving with step config, memory store refusals, locale catalogs next to the named source, seeding an entity and pinning now for one request, cascaded arms with their own effects, and the list of every trait the cascade moved.

## Tests for carried state and config
Lines: 4201-4500
More step tests check that arrays of objects and bytes carry to the next request, that nested arrays are seeded while siblings stay, that a row created by an earlier request can be deleted by a later one, that an emit reports its evaluated payload, and that a failed payload is no emit. The config test shows that one call takes one value per knob, an undeclared knob is refused and a listener keeps its default. The live test shows that os effects run only when live is set.

## Tests for live calls and identity
Lines: 4501-4800
The live read test delivers the success route for an existing file and the failure route for a missing file, and a replay leaves the ask pending. The settleMs test runs a sleep process and checks that settleMs cuts a wait off, that without it the step waits, and that settleMs applies to live calls only. The identity test shows that a step identity becomes the user, that no identity or a null identity gives the anonymous viewer, and that the old viewer key is retired. The os effect test shows an os ask is reported and not failed in a replay.

## Tests for rows and refusals
Lines: 4801-4967
The row test shows that entityAfter reports the row after a firing request and the seeded row after a request that fires nothing. The emit test shows that an emit whose payload fails to evaluate is never reported, while a literal emit is. The refusal test shows that an entity that is not an object, or a now that is not a number, is refused with a message.

## How the crate uses this file
Lines: 4968-5023
The last test checks that a bad argument and an unknown operation fail with a clear message. Outside the tests, this file is used from the crate root and its siblings. The root calls generate_child for the hidden __generate command, and program_inspect imports the failure helper and is called from here for inspectSource and program read with inspect. Other commands call discover_packages, resolved_value, resolved_program, resolved_read, formatted_text and resolve_vectors, and the Rust shell host uses ProgramHost as its SubstrateHandler through run_cascade and the program ops. The kernel's definition of SubstrateHandler, the reflect module and the dev module's resolved_file live elsewhere.
