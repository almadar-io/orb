## What this file is for
Lines: 1-13
This file draws the upload drop zone molecule for the iOS shell's SwiftUI renderers: a dashed box the user taps to pick files, which are then read and sent to the runtime as an event. The tier comment marks it as a molecule styled only by theme tokens. It imports UniformTypeIdentifiers, Apple's framework for file type descriptions.

UploadDropZoneMoleculeView is a View struct holding props, an onEvent closure and the theme from the environment. Two State values keep local state: importing, which controls the file picker, and failure, an error message string.

## Turning the accept prop into file types
Lines: 15-31
The computed property types converts a comma separated accept string, such as image/* or .pdf, into an array of UTType values. It splits on commas, trims whitespace, and uses compactMap to drop entries that cannot be resolved. Inside the closure, a part ending in slash star is matched against image, video, audio and text through a switch; a part starting with a dot becomes a type from a filename extension; anything else is treated as a MIME type. Each of these initialisers returns an optional, which compactMap filters. When nothing resolves, the zone accepts any item.

```mermaid
flowchart LR
A[accept string] --> B[split and trim]
B --> C[UTType list]
C --> D[fileImporter]
```

## The body and the file importer
Lines: 33-60
body reads disabled and a label with a default. A VStack shows an icon that switches to an alert icon when failure is set, the label, a summary caption and the failure text. Modifiers give a surface background, a rounded clip, and a dashed border built with StrokeStyle and a dash array, which turns error coloured on failure. A tap sets importing to true unless disabled.

The fileImporter modifier takes a binding to importing, written with a dollar sign, which is SwiftUI's syntax for a two-way reference to State. It also takes the allowed types and whether multiple selection is allowed, which is true when maxFiles is above one. Its result closure uses a switch on a Result value: success passes the URLs to receive, failure sets a message. Accessibility traits make the whole zone behave as one button.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Picking : tap
Picking --> Idle : files received
Picking --> Failed : read error
Failed --> Picking : tap
```

## Summary text and reading files
Lines: 62-99
summary returns the description prop when present, otherwise it builds hints from accept, maxSize and maxFiles. ByteCountFormatter turns the byte limit into human text, and joined puts the parts together.

receive checks the number of URLs against maxFiles and stops with a message when there are too many. For each URL it calls startAccessingSecurityScopedResource, because files picked through the system picker are sandboxed, and registers a defer block that stops access when the loop body ends, whatever path exits. Defer runs code at scope exit, much like a destructor in Rust. It reads the data with try and a question mark inside a guard, rejects a file over maxSize, finds the MIME type from the extension and builds the content as text or as a base64 data URL depending on the readAs prop. Each file becomes a dictionary with name, size, type and content. On success the failure message is cleared and the action event is sent with a files array through eventEnvelope, a helper defined elsewhere.

```mermaid
sequenceDiagram
participant User
participant Zone
participant Runtime
User->>Zone: pick files
Zone->>Zone: read and check size
Zone->>Runtime: action event with files
```

## How the rest of the crate uses it
Lines: 102-109
UploadDropZoneRenderer is a ViewBuilder function that returns AnyView. Type erasure lets a registry defined elsewhere hold all renderers under one signature of props, optional modifier and onEvent.
