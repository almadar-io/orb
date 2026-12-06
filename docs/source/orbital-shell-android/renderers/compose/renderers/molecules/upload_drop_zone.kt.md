## What this file is for
Lines: 1-47
This file defines UploadDropZoneRenderer, a molecule-tier Compose renderer that shows a dashed drop area and opens the Android document picker when tapped. It takes the usual props, Modifier and onEvent. The imports include Android specific types: OpenableColumns for file metadata, Base64 for encoding, ActivityResultContracts for the picker, and coroutine dispatchers.

The function reads the palette, the Android Context from LocalContext, and a coroutine scope from rememberCoroutineScope, which ties launched coroutines to the composable's lifetime. error is remember state. The accept list, maxSize, maxFiles, readAs mode, disabled flag, action and label come from props with defaults.

## Building help text and the picker
Lines: 48-80
sizeText is a lambda turning bytes into B, KB or MB text. The default description joins optional pieces, built with listOfNotNull so absent pieces drop out. The accepted types are split on commas and trimmed, and the MIME types are those that contain a slash, defaulting to a wildcard.

rememberLauncherForActivityResult with the OpenMultipleDocuments contract registers a callback that receives the chosen URIs. A local class Picked holds uri, name, size and type. For each URI the code queries the content resolver for the display name and size, using use, which closes the cursor like a scoped resource. Then validation finds the first invalid type, the first file over the size limit, and sets error text for too many files, a wrong type, an oversized file, or an empty string.

```mermaid
flowchart LR
A[picked URIs] --> B[metadata query]
B --> C[type check]
B --> D[size check]
C --> E[error text]
D --> E
```

## Reading files and sending the event
Lines: 81-104
If there is no error, at least one file and an action, scope.launch starts a coroutine. withContext on Dispatchers.IO moves the byte reading off the main thread. Each file is read through openInputStream and use, then encoded as text or as a data URL with Base64. A try and catch on IOException turns a read failure into null and a user visible error message.

On success the declared actionPayload is merged with a files array, and onEvent is called with the action and an envelope built from the bare props. So the runtime receives the file contents as event data.

```mermaid
sequenceDiagram
User->>Launcher: pick files
Launcher->>Coroutine: validated files
Coroutine->>IO: read bytes
Coroutine->>onEvent: action with files
```

## The drop zone UI
Lines: 105-132
The visual is a Column with a clipped shape, a surface background and a drawBehind dashed rounded stroke. The stroke is the error colour when error is set. It is clickable unless disabled, with Role.Button, and clicking calls launcher.launch with the MIME list. A tag, alpha and label modifiers follow for verification and accessibility. Inside are a glyph that becomes file-warning on error, the label, and either the error text or the description.

The shell resolves this renderer by pattern name; helpers like almadarJson, eventEnvelope and AlmadarGlyph are defined elsewhere in the package.
