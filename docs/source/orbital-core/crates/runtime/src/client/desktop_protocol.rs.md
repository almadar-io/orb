## What this file is for
Lines: 1-29

This file defines the protocol between orb and the separate orb-desktop executable. The header explains the split: the native GUI, with its window, render probe and screenshots, ships as its own program so the orb binary links no GUI code. The program is driven in two ways. The request command reads a DesktopEnvelope as JSON on stdin and prints a DesktopReply as JSON. The window command opens the app window.

The file sits in the client module of the runtime crate. It uses the shell protocol helpers from the base crate: exchange, read_request, reply_exit, Program, ShellFailure and a failure code. PROTOCOL_VERSION is a constant of 1 and CODE_PROTOCOL_INCOMPATIBLE is an error code string. The function program builds a Program description that names the binary, an environment variable override, the package that ships it, and a human description.

## Request, envelope and reply types
Lines: 31-85

DesktopRequest is an enum whose variants carry data. The serde attributes are the central idea. tag equals command makes the JSON an object with a command field naming the variant, and rename_all and rename_all_fields make variant names and fields camelCase. The variants are Coverage, which asks which patterns a renderer draws, PaintCanvas, which paints one game canvas pattern headlessly, and Screenshot, which writes images. Screenshot has optional route, server and viewport fields. The attribute default plus skip_serializing_if on an Option means the field may be absent in JSON and is left out when None.

Screenshot holds its schema as a Box of OrbitalSchema. Box puts the large value on the heap so the enum stays small. CaptureViewport is a small Copy struct of width, height and scale. DesktopEnvelope pairs the protocol number with the request, so a version mismatch can be seen before the request is read. DesktopReply is an enum of Coverage lists, a Canvas outcome from the render probe, a list of written files, and an Error carrying a ShellFailure. RENDERERS is a const slice of the two names dioxus and tui.

```mermaid
classDiagram
DesktopEnvelope --> DesktopRequest : request
DesktopRequest <|-- Coverage
DesktopRequest <|-- PaintCanvas
DesktopRequest <|-- Screenshot
DesktopReply <|-- Error
```

## The program trait and the executable's main
Lines: 87-156

DesktopProgram is a trait with two methods: handle turns a request into a reply or a ShellFailure, and open_window opens the app window for a resolved program. The real GUI implements it in another crate. The free function handle takes a trait object, written &dyn DesktopProgram, so the protocol code works with any implementation. It refuses a request whose protocol number differs, with a message telling the user to run orb update. Then it calls the program and converts a failure into an Error reply with unwrap_or_else and the variant constructor used as a function.

run is the main of orb-desktop. It collects the arguments after the program name into a Vec and matches on the slice. Slice patterns are used: [cmd] matches exactly one element, and [cmd, schema, rest @ ..] binds the tail. Match guards test the command text. For request it reads the envelope from stdin, handles it and prints the reply with reply_exit. For window it parses flags and opens the window. window_flags walks the arguments as an iterator, using the question mark on Option to fail on a missing value, and uses Option::replace to reject a flag that appears twice. It returns the default renderer when none is given.

```mermaid
flowchart LR
A[run] --> B[handle]
A --> C[window_flags]
B --> D[DesktopProgram]
C --> E[open_window]
```

## Calling the program from orb
Lines: 158-182

request and open_window are the orb side of the protocol. request builds an envelope with the current version and calls exchange, which starts the binary, sends JSON and reads the reply. A reply of the Error variant becomes an Err so callers use ordinary Result handling. open_window builds a std::process::Command, adds arguments, runs it with status and maps a spawn error or a failing exit code to a ShellFailure.

## Tests and how the crate uses this file
Lines: 184-266

The tests define a Fake program that implements DesktopProgram, which shows the trait is easy to mock. They check that coverage returns the lists, that another protocol is refused before the program runs, that the envelope and a canvas reply round-trip through JSON with the tag lowercased to coverage, that window flags default to dioxus and accept each flag once, that the viewport is optional, that a program failure becomes an Error reply, and that a missing program names the package to add. The orb command and the orb-desktop binary use this file; their code is defined elsewhere.
