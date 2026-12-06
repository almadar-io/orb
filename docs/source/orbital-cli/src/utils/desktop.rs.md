## What this file is for
Lines: 1-35
This small file lets the orb binary use the native GUI without linking one. As its header says, orb runs the window, the Layer 2 render probe and screenshots as a separate program called orb-desktop, spoken to through orbital_core::desktop_protocol. The file imports the probe trait RenderTarget, the outcome type GameCanvasOutcome, and the protocol's request and reply enums.

failure converts a ShellFailure from the shell protocol into an anyhow error by formatting it with its Display implementation. locate finds the program on disk: it gets the working directory, the user store directory with unwrap_or_else as a fallback, and calls find_program with the program name, the directory of the running binary, the working directory and the user store, mapping any error through failure. The fallible chain shows how map_err adapts one error type to another.

RENDERER is a string constant naming dioxus. RemoteTarget is a struct holding the binary path and two HashSets of pattern names, supported and stubbed. Its fields are private, so only this module constructs it.

```mermaid
flowchart LR
A[target] --> B[locate]
A --> C[Coverage request]
C --> D[RemoteTarget]
```

## The render target
Lines: 36-66
RemoteTarget implements the RenderTarget trait, which is defined elsewhere in orbital_core. A trait is a set of methods a type promises to provide, and implementing it lets the probe use RemoteTarget without knowing its type. supports checks the supported set and is_stub the stubbed set. probe_game_canvas builds a DesktopRequest::PaintCanvas with the renderer, the pattern name and a clone of the props, sends it through desktop_protocol::request, and matches the result: a Canvas reply gives the outcome, any other reply and any protocol failure become a GameCanvasOutcome::Fail with a message. This is error handling by turning every bad path into a value of the outcome enum.

target is the constructor. It locates the binary, asks for Coverage from the renderer, and on a Coverage reply collects both lists into sets. Any other reply bails with a message.

```mermaid
sequenceDiagram
participant T as RemoteTarget
participant D as desktop_protocol
participant P as orb-desktop
T->>D: PaintCanvas request
D->>P: run program
P-->>D: Canvas outcome
D-->>T: DesktopReply
```

## How the crate uses it
Lines: 1-66
The verify and screenshot commands in orbital-cli call target to get a RemoteTarget and pass it to the probe in orbital_core. The std and kernel own the protocol; this file only finds the program and translates between its replies and the probe's trait. The utils mod file declares it as pub(crate) mod desktop.
