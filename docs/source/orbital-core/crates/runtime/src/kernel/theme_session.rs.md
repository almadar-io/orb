## What this file is for
Lines: 1-22
This file gives a session a bound theme (gap G-CROSS-395), on the same path as identity. The operation theme/set binds a declared theme key to the session, and theme/clear returns it to the declared theme. While a session is bound, the value @currentTheme for its dispatches is that key, ahead of every declared theme. The kernel the step runs on binds it, since the operators run on any host. A server binding reaches the client in its frames, and the client mirrors it into the same session map.

PROGRAM_SESSION is an empty string constant naming the session of ticks, boot and hooks. Refused is a small private struct holding a static string kind and an error message, and refused builds one with impl Into of String, so callers pass a string literal or a formatted String.

## Reading and mirroring the bound theme
Lines: 24-81
Methods are added to RuntimeKernel in a second file with an impl block. theme_session_key picks the session of the current thread or falls back to the program session, using unwrap_or_else with a closure so the fallback Arc is built only when needed. session_theme reads the session's key from a shared map under a read lock. mirrored_theme gives a FrameTheme for a response's frame delta, but a client kernel returns None because it mirrors and never owns. mirror_theme does the reverse on a client: it inserts or removes the server's key in the same map.

declared_theme_keys flat-maps over every registered schema, since only declared themes ship a stylesheet and only these may be bound. declared_app_theme resolves the app-level theme for a session with no bound key, and session_theme_key and session_resolved_theme resolve the bound key through functions of orbital_core_base::theme.

```mermaid
flowchart LR
A[theme set] --> B[stage_theme]
B --> C[settle_theme]
C --> D[session map]
D --> E[session_theme]
D --> F[mirrored_theme]
```

## Running the theme effects
Lines: 83-128
exec_theme runs theme/set and theme/clear. It uses let-else to get the custom effect, and a debug_assert that the name is a theme effect, a check compiled out in release builds. It resolves the arguments, calls theme_set or theme_clear, and builds a result. On success it pushes an executed effect and an optional completion Emit for the success route with a payload holding the theme. On refusal it logs an error with the kind and message, and pushes a failed effect plus an optional failure route emit. push_with_completion comes from step_effects.

settle_theme ends the step. The staged change is taken from the step state with take; it takes hold only when the step committed, and is dropped otherwise. The tuple pattern with a true literal checks both parts at once. stage_theme records a pending change instead of writing the map right away.

## The operators
Lines: 130-156
theme_set matches the argument slice against the pattern of one string value, a slice pattern, and refuses any other shape. It refuses an empty key or one not among the declared keys, naming the places a theme may be declared. It stages the key and returns it. theme_clear takes no argument, stages None and returns the declared app theme.

theme_payload is generic over a const parameter N, the length of an array of key and value pairs. Const generics let one function accept arrays of any fixed size; it collects the pairs into a ValueMap and wraps them in a Value object. The step effects code calls exec_theme and settle_theme when a trait runs and ends.
