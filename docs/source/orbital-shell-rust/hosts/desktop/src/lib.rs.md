## What this file is for
Lines: 1-31
This crate is orb-desktop, the native GUI as a program speaking the desktop protocol in orbital_core::desktop_protocol. The doc comment says it hosts two renderers, Dioxus for the window and PNG screenshots and the terminal for text frames, and that one is picked per request by name.

The imports are long: the Dioxus and terminal client crates, the kernel bridge types, ClientCore and ClientKernel, and protocol types such as DesktopProgram, DesktopRequest and DesktopReply. Desktop is a unit struct that will implement DesktopProgram. Constants set the default screenshot viewport to 1280 by 900, the text size to 160 by 50, and the route capture to at most 40 frames 50 milliseconds apart. The helper failed builds a ShellFailure from anything that converts into a String, using impl Into.

Renderer is a small enum with Dioxus and Tui, deriving Clone and Copy so it can be passed by value. Renderer::parse matches the name and returns a bad request failure that lists the allowed names from the RENDERERS constant.

```mermaid
classDiagram
DesktopProgram <|-- Desktop
Desktop --> Renderer
Desktop --> Surface
```

## Building a circuit
Lines: 49-75
client_schema turns the schema into a value, applies the core client_program projection and turns it back. The comment says this is the same projection the browser receives, so the server's boot and protocol orbitals stay on the server. kernel builds an in process KernelBridge and wraps it in Arc as a trait object, Arc of dyn ServerBridge, so either a local or a remote bridge can be used behind one type.

circuit creates the client role circuit over a bridge. If the ClientKernel refuses the program, it does not fail the capture. It builds a core that paints the refusal as an error state, as the web does. A match on the Result handles both cases.

## The Surface enum
Lines: 77-119
Surface is an enum with a Dioxus variant that holds nothing and a Tui variant that holds a boxed TuiApp. Box puts the large value on the heap, which keeps the enum small. mount builds the circuit and either hands it to the Dioxus shell and loads the program stylesheets into a thread local, or builds a terminal app.

drive takes a closure f of type impl FnOnce over a mutable ClientCore and returns what the closure returns. The generic R lets callers get any result. For Dioxus it calls with_core, for the terminal it passes the app's core directly. capture writes either a PNG through the GPU capture function or a text file rendered at a fixed size, and returns the path.

## Screenshots
Lines: 121-202
screenshot creates the output folder, mounts a surface with an in process kernel, and for each orbital sets it current, initialises all traits, settles the circuit for eight rounds and captures a file named from the item and the index. The range is zero up to the orbital count, or at least one.

screenshot_route captures a given route. With a server URL it uses the client projection and a SyncServerBridge, otherwise a local kernel. It navigates when the route is not the one already mounted, settles, then runs host frames up to the limit, stopping when nothing ran and nothing is awaiting, which mimics the window's frame loop. It writes a tree JSON file with painted_tree and captures the image. painted_tree collects every slot's pattern, source trait and props, the current state and status, sorting slot names so the file is stable, so a review can read the input to the painter instead of guessing from pixels.

```mermaid
sequenceDiagram
participant D as Desktop
participant S as Surface
participant C as ClientCore
D->>S: mount
D->>C: navigate and settle
C-->>D: painted tree
D->>S: capture
```

## The DesktopProgram impl
Lines: 204-265
coverage returns which patterns each renderer supports, asking the Dioxus registry for complete coverage and its stubbed list, or the terminal registry.

Desktop implements DesktopProgram. handle matches a DesktopRequest. Coverage and PaintCanvas answer directly, where PaintCanvas on the terminal skips with a message since it paints no canvases. Screenshot matches on the optional route to choose the route or the full capture, and converts the result into a DesktopReply::Files or a ShellFailure with map and map_err.

open_window parses the renderer. For the terminal it runs the terminal app. For Dioxus it reads the schema file, builds stylesheets, picks a local or remote bridge, mounts the circuit and opens the native window, which blocks until it closes. The orb command line calls these methods through the protocol runner, and the Dioxus and terminal crates supply the renderers.
