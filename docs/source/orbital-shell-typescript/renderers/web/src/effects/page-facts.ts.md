## What this file is for
Lines: 1-1
This file has a single line: export star from @almadar/shell-browser/page-facts. It is a pure re-export, so the web renderer exposes the page facts module of the shell-browser package under its own effects path, and consumers need not depend on shell-browser directly. The star form forwards every public name, both values and types.

The code behind it is defined in the shell-browser package, which this file does not show, so nothing can be said here about what facts it exposes. The diagram shows the single hop.

```mermaid
flowchart LR
A[shell-browser page-facts] --> B[effects page-facts]
```

The rest of the web renderer imports from this path when it needs those facts.
