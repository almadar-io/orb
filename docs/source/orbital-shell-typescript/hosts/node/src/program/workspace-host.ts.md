## What this file is for
Lines: 1-23
This file defines the slim contract between the program host and a workspace, plus the place a host installs its workspaces. It imports only the type ServiceCallContext from shell-runtime. The doc comment says the runtime package implements the port over the std-workspace behavior on the kernel.

WorkspacePort is an interface of what the program host drives: a readonly absolute workDir, a writeFile that returns a promise, a snapshot that returns an oid object or null, and listSnapshots with an optional limit. WorkspaceHost has a readonly root and an open method that takes a workspace name and the call context and returns a promise of a port. The comment says a workspace lives under the root, the owner, then the session. Readonly members cannot be reassigned after creation.

## The installed host
Lines: 24-40
A module-level variable installedHost starts as null and holds a WorkspaceHost or null. installWorkspaceHost sets it at boot, uninstallWorkspaceHost resets it for tests, and installedWorkspaceHost reads it. This is a simple module singleton: only one workspace host exists per process, and the null return means a host that keeps none.

```mermaid
flowchart LR
A[installWorkspaceHost] --> B[installedHost]
B --> C[installedWorkspaceHost]
D[uninstallWorkspaceHost] --> B
```

## The owner segment
Lines: 41-55
workspaceOwnerSegment turns a principal name into one safe directory name. It encodes the principal as UTF-8 bytes with TextEncoder and loops over them. Letters, digits and the hyphen are kept, and every other byte, the underscore included, becomes an underscore followed by two hex digits, using toString with base 16 and padStart. Because the underscore itself is escaped, the encoding is reversible and no two principals can collide.

## How the crate uses it
Lines: 55-55
The kernel workspace host implements WorkspaceHost and uses the owner segment to build paths, and createProgramHandlers reads and installs the host through these functions. The program index file, defined elsewhere in this folder, consumes the installed host.
