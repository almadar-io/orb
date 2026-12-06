## The game client generator
Lines: 1-32
This file is the game twin of desktop.rs, in the codegen module of the Rust shell. Its doc comment calls it the lightweight game client generator and says it emits the src/bin/game.rs entry point: the same Dioxus window the shell ships in its renderers folder, over the app's server. It has one public function, generate_game_bin, that returns a String holding Rust source.

Like the desktop generator, the body is a raw string literal ended by a to_string call. A raw string literal starts with r, any number of hash marks and a quote, and ends with a quote and the same number of hashes. The content does not interpret escapes, so generated code with quotes needs no escaping. The cost is that nothing checks the generated source at compile time of the shell; the tests of the generated project do that.

The generated text differs from the desktop one only in its doc comment, where it names the game client and the command cargo run with the bin name game. The code is identical: it reads SERVER_URL with the default of 127.0.0.1 on port 3030, parses resolved.orb into a schema, builds stylesheets with program_stylesheets, mounts the schema with a SyncServerBridge wrapped in an Arc and cast to Arc<dyn ServerBridge>, converts a string error with map_err and anyhow::Error::msg, and calls open_window with the style text and the title. Using the same window for both means a game is a program whose pages draw to a canvas, and no separate game renderer is needed in the client. The backend in backend.rs lists the output as src/bin/game.rs.

```mermaid
flowchart LR
A[generate game bin] --> B[game rs text]
B --> C[SyncServerBridge]
C --> D[Dioxus window]
```
