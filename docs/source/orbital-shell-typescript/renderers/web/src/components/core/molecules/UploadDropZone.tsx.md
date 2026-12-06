## What this file is for
Lines: 1-55

This file defines UploadDropZone, a dashed area where the user drops files or clicks to browse. It validates the files and then reports them through a callback, through the event bus, or both. It sits in the web renderer's molecules folder and uses the Icon and Typography atoms, the event bus and translation.

useSafeEventBus wraps useEventBus in a try and catch and falls back to a no-op object when no provider exists.

UploadDropZoneProps extends A11yProps. It has the accepted types, a maximum size in bytes, a maximum file count, a label, a description, an icon, a disabled flag, readAs, an action event, an actionPayload and onFiles. readAs is a union of dataUrl and text and says how a file is read into the content field. The action event has the type EventEmit with a payload that holds a list of objects with name, size, type and content strings, so the event carries the file bytes, not only metadata.

formatFileSize is an exported pure function that returns bytes, rounded kilobytes or rounded megabytes with a unit suffix.

## Validation
Lines: 56-120

The component destructures defaults, such as one file and a data url read. The label falls back to a translation. It keeps whether a drag is over the zone and an error message in state, and a ref to a hidden file input.

defaultDescription builds an array of up to three strings, each null when its option is unset, filters the nulls with filter(Boolean) and joins them with a period and space.

validateFiles is a useCallback returning an object with the valid files and an error string or null. It splits the accept string on commas and builds matchesAccept, a closure. For each accepted type, a wildcard such as image slash star compares the start of the file's MIME type, and anything else compares the MIME type exactly or the file name's extension, lowercased. The loop checks each file in order: a wrong type, a size above the maximum, or more files than allowed each push a reason onto the rejected list, and otherwise the file is valid. A partial error text lists all rejected files joined by semicolons.

## Handling files
Lines: 121-167

handleFiles validates, stores the error, and, when there are valid files, calls onFiles with the File objects. When an action event is configured, it reads the files. The comment explains why: the event payload must carry the bytes, since a downstream storage handler has nothing to store otherwise, and the size is already capped before anything is read.

Each file is wrapped in a Promise, with a FileReader. The load handler resolves an object with name, size, type and content, using String of the result with a fallback for null. The error handler rejects with the reader's error. Depending on readAs, it calls readAsText or readAsDataURL. Promise.all waits for every file, then emits UI: plus the action with the extra payload spread and the files list. A catch sets a translated read failure error. The call begins with void, which marks the promise as intentionally not awaited.

```mermaid
sequenceDiagram
handleDrop->>handleFiles: files
handleFiles->>validateFiles: files
handleFiles->>FileReader: read each file
FileReader->>handleFiles: content
handleFiles->>eventBus: emit UI action
```

## Drag handlers and markup
Lines: 168-270

The three drag handlers call preventDefault and stopPropagation, since the browser would otherwise open the dropped file. handleDragOver sets the highlight unless disabled. handleDragLeave clears it. handleDrop clears it, ignores disabled zones and passes Array.from of the dropped files to handleFiles. handleClick forwards a click to the hidden input. handleInputChange passes the chosen files to handleFiles, and resets the input value, so choosing the same file twice still fires a change.

The root div is a role button that can be focused, with a key handler for Enter and space, an aria-label, and classes for the dashed border that change with the drag, error and disabled states. The hidden input is aria-hidden and allows multiple files only when maxFiles is above one.

The icon is chosen with a nested ternary: a warning icon on error, the caller's icon if given, with a typeof check for the name or component form, and an upload icon otherwise. The label changes while dragging over, and the line below shows the error or the description.

UploadDropZone and formatFileSize are exported. Which forms use the zone, and which handlers store the uploaded files, are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> isDragOver : handleDragOver
isDragOver --> [*] : handleDragLeave
isDragOver --> [*] : handleDrop
```
