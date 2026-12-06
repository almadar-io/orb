## What this file is for
Lines: 1-11
This module answers the browser file picker ask on the web host. It imports HostAskError and the types FilePickerRequest and PickedFile from the shell-runtime host module, where the ask contract is defined. The host's job is raw input and output, so this file opens a picker, reads the bytes, and returns plain data.

readAsDataUrl takes a File and returns a Promise of a string. It wraps the callback-based FileReader in a new Promise: onload resolves with the result if it is a string and otherwise rejects with a HostAskError coded unavailable, and onerror rejects the same way. The error carries a code and a message naming the file.

## Picking files
Lines: 12-28
pickFiles takes a request and returns a Promise of a readonly array of PickedFile. Without a document, which is the case during server rendering, it returns a rejected Promise with an unavailable error. Otherwise it creates a detached input element, which the doc comment says works on every browser and on phones, sets its type to file, copies the multiple flag, and sets accept only when the request's accept string is non-empty.

The Promise registers two listeners, each with the option once. A cancel event rejects with a cancelled error, so closing the dialog answers cancelled. A change event converts the FileList with Array.from, rejects with cancelled if it is empty, and otherwise maps every file to an object holding its name, size, type, last modified time and content read as a data URL, using an async arrow inside map and Promise.all to wait for all. The result and the error go to resolve and reject. It then clicks the input to open the picker.

```mermaid
sequenceDiagram
participant K as Kernel ask
participant P as pickFiles
participant B as Browser
K->>P: FilePickerRequest
P->>B: input click
B->>P: change or cancel
P->>K: PickedFile list or error
```

The web host registers pickFiles as its browser open-file-picker handler; that wiring is defined elsewhere.
