## What this file is for
Lines: 1-18
This file is the terminal host's driver. It runs the TuiApp in a real terminal with crossterm and ratatui. It has no doc comment at the top, but the imports show the layout. Crossterm handles raw mode, the alternate screen and key events. Ratatui draws frames. The kernel side comes from orbital_core client types: KernelBridge, ServerBridge, ClientCore and ClientKernel. PatternRenderer and TuiApp come from the parent crate through super.

## Entry points
Lines: 20-40
run takes a schema path and an optional server URL, and calls run_with_renderers with an empty list. run_with_renderers takes a Vec of Box of dyn PatternRenderer, so callers can add their own renderers of different types, each boxed on the heap behind the trait. It parses the schema file, builds a bridge, creates the TuiApp, sets up the terminal, runs the loop and restores the terminal. The restore call happens whether the loop ended well or not, because the result is saved first and returned last. The question mark operator converts errors into anyhow::Error.

```mermaid
flowchart LR
A[run] --> B[run_with_renderers]
B --> C[TuiApp new]
B --> D[run_app]
```

## Terminal setup and the loop
Lines: 42-73
setup_terminal enables raw mode and enters the alternate screen, and restore_terminal reverses both. Raw mode delivers keys one at a time without echo, and the alternate screen keeps the user's shell output intact.

run_app loops: it draws a frame with a closure that calls app.draw, runs one settle round of the events queued during rendering, then polls for input for up to 100 milliseconds. If a key event arrives and it is a press, rather than a release or a repeat, handle_key_event is called, and a true result ends the loop. The function takes a mutable reference to the terminal and to the app, so it borrows them without taking ownership.

```mermaid
sequenceDiagram
participant L as run_app
participant T as Terminal
participant A as TuiApp
L->>T: draw frame
L->>A: settle_round
L->>A: handle_key_event
```

## Transport and constructing the app
Lines: 75-109
bridge chooses the transport. With a server URL it builds a SyncServerBridge, otherwise an in process KernelBridge, which works offline. Both are wrapped in Arc and returned as Arc of dyn ServerBridge, so the caller sees one type. The match is an expression whose arms have different concrete types that coerce to the same trait object.

TuiApp::new is written in an impl block here, though the struct is defined elsewhere in the crate. With a bridge it builds a ClientKernel and a ClientCore around it. Without one it builds a ClientCore with no bridge. It then calls TuiApp::with_core. The desktop host calls with_core directly, and the run function serves the orb command line when the terminal renderer is chosen.
