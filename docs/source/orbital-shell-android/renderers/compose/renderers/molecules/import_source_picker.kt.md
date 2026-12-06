## What this file is for
Lines: 1-37
This file defines ImportSourcePickerRenderer, a list of import sources where a source can be a file the user picks from the device or an event-based choice. It is a molecule in the Android shell and, unlike most renderers, uses Android platform APIs such as Uri, ContentResolver and the activity result contracts. It starts by reading the theme palette, the geometry tokens, the current Android Context from LocalContext, and a rounded shape.

## Reading picked files
Lines: 38-60
sources is the filtered array of source objects. eventOf is a lambda that picks the event name from the prop onFilesSelected for file sources, or onSelect otherwise. deliver is a lambda that takes a list of Uri values. For each uri, openInputStream with use reads all bytes and closes the stream automatically; use is Kotlin's way of ensuring a resource closes. Failing to open returns null and skips the file through a labeled return. The display name comes from a cursor query, with the last path segment as fallback. Each file becomes a JSON object with name, size, MIME type and the bytes decoded as text. If any files were read, onEvent receives the files array in an envelope.

pickOne and pickMany come from rememberLauncherForActivityResult with the OpenDocument and OpenMultipleDocuments contracts, which register the system file picker and call a lambda with the result. mimeTypes converts the web style accept list, extensions such as .md or MIME types, into an array, using MimeTypeMap for extensions and */* when nothing is left.

```mermaid
sequenceDiagram
participant User
participant Picker
participant Renderer
participant Runtime
User->>Renderer: tap file source
Renderer->>Picker: launch with types
Picker->>Renderer: uris
Renderer->>Runtime: onEvent files
```

## The list of sources
Lines: 61-100
A Column shows an optional title. Each source becomes a Row, dimmed when disabled, clipped to the shape, with a card background and border, and clickable with a button role when enabled and an event exists. Clicking a file source launches the single or multiple picker depending on the multiple flag. Any other kind sends the event with the source id. Each row shows an icon and a label with an optional description.

At the end, a moreSources prop is drawn through RenderChild if it has content, accepting an array or a single node.

```mermaid
flowchart LR
A[source] --> B[file kind]
A --> C[other kind]
B --> D[system picker]
C --> E[onEvent]
```

The renderer registry of the shell maps the import source picker pattern to this function.
