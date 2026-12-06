## The browser auth entry
Lines: 1-1
This file is a single line: export star from the auth module of the shell-browser package. A star re-export copies every public export of that module into this one, so the web renderer exposes the browser auth surface under its own package path without defining anything itself.

The file is the entry point of the auth browser sub-path of the web renderer. The types it carries, such as BrowserAuth and SignedInUser, are defined in the shell-browser package, and the React file next to it imports them from there.

```mermaid
flowchart LR
A[Renderer auth browser] --> B[shell-browser auth]
```

## How the crate uses it
Lines: 1-1
Apps that import the renderer's browser auth path get the shell-browser exports through this line. The React provider in the neighbouring file imports from shell-browser directly rather than through this file.
