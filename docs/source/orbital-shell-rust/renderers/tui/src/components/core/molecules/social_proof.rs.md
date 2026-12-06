## What this file is for
Lines: 1-11
This is a generated terminal renderer for the social-proof pattern in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header says. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer and its render method
Lines: 12-39
SocialProofRenderer is a unit struct with an associated constant NAME set to social-proof, returned by pattern_name from the PatternRenderer impl.

The render method reads the title prop, defaulting to Trusted by, and draws it in a bordered Block as a plain Paragraph. Logos and quotes are not drawn. Only the heading text is shown. This file imports fewer ratatui items than most, with no Line type, because a String converts straight into a Paragraph.

```mermaid
flowchart LR
A[SocialProofRenderer] -->|implements| B[PatternRenderer]
B --> C[render]
C --> D[title prop]
D --> E[Paragraph in Block]
```

## How the crate uses it
Lines: 39-39
The molecules module in the same folder registers this renderer under its pattern name for the shell to call.
