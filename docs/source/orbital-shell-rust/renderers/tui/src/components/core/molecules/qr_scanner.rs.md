## What this file is for
Lines: 1-11
This file is a generated terminal renderer for the qr-scanner pattern, in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header says. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer type
Lines: 12-22
QrScannerRenderer is a unit struct with an associated constant NAME set to qr-scanner. The PatternRenderer impl returns it from pattern_name.

```mermaid
flowchart LR
A[QrScannerRenderer] -->|has const| B[NAME]
A -->|implements| C[PatternRenderer]
C --> D[render]
```

## Status from props
Lines: 24-37
The method reads paused, defaulting to false, and facingMode, defaulting to environment. The status is chosen by an if expression that yields a static string, PAUSED or SCANNING. An if expression needs both branches to have the same type, and here both are string slices.

```mermaid
stateDiagram-v2
[*] --> SCANNING
SCANNING --> PAUSED : paused true
PAUSED --> SCANNING : paused false
```

## Drawing the frame
Lines: 38-55
The lines vector holds six box-drawing lines that form a framed square labelled QR FRAME, followed by a status line with the facing mode in brackets. The status line is yellow when paused and green when not, and the colour is chosen by an if expression placed inside the argument of the fg call. The Text is drawn as a Paragraph in a bordered Block titled qr-scanner. A terminal has no camera, so the frame is a drawn stand-in.

## How the crate uses it
Lines: 55-55
The molecules module in the same folder registers this renderer under its pattern name for the shell to call.
