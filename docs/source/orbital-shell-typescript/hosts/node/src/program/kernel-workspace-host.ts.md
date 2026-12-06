## What this file is for
Lines: 1-12
This file is the Node workspace host built on std-workspace running on the kernel. The header says a workspace is a git repository under the project workspaces folder, that the atom performs every file and git call through the program's own os grants, and that this host only fires its events and reads what they emit.

The imports are synchronous file functions, tmpdir, join, types from core and shell-runtime, the WorkspaceHost and WorkspacePort types with workspaceOwnerSegment from the sibling file, and emitPayload, KernelProgram and resolveProgramFile from the kernel-program file.

## Bucket configuration
Lines: 13-48
KernelWorkspaceBucket is an interface describing an S3-compatible bucket: name, endpoint, region, and two fields that hold the names of credentials rather than the secrets. Three constants hold the Google Cloud Storage endpoint and the two environment variable names. workspaceBucketFromEnv reads ALMADAR_WORKSPACE_BUCKET and returns the bucket description or undefined, in which case workspaces stay on disk.

KernelWorkspaceHostOptions has an optional bucket, a required projectRoot, an optional orb binary and optional kernel options typed with Omit, which removes two keys from another type.

## The generated program
Lines: 49-76
Constants name the orbital Workspaces and its trait. workspacesRoot joins the project root with the workspaces folder. programText builds source text for a small program in the .lolo language: an app header with an optional egress list, an fs grant of read, write, create and remove over the root, and the exec grant for git, then a uses line for std-workspace and an orbital whose trait config carries the root and, for a bucket, the store settings. It builds this with template literals and JSON.stringify to quote values safely. The program is data produced here and parsed by orb later.

## Failure and snapshot helpers
Lines: 77-93
failure builds an Error from a failed event name by reading its message string through emitPayload, falling back to the run's error or a default text. Snapshot is a local interface. snapshots takes an event payload, returns an empty array if the field is not an array, and uses flatMap with a type check on each row to keep only well-formed ones. Checking fields at runtime is how untyped event payloads become typed values.

## The host
Lines: 94-153
kernelWorkspaceHost keeps a lazily created program promise and a tail promise. open uses the nullish assignment operator to start an async function once: it creates the root, resolves its real path, writes the generated program into a temporary directory, resolves it with orb, opens a KernelProgram, and removes the directory in a finally block. Concurrent callers share the same promise.

run is a generic helper that chains each request onto the tail, so requests run one at a time, dispatches an event to the orbital as the principal, and passes the run to a reader. The returned host opens a workspace only for a signed-in principal, otherwise throwing. Its port computes workDir from two owner segments, and its three methods fire WORKSPACE_WRITE_FILE, WORKSPACE_SNAPSHOT and WORKSPACE_HISTORY, and read the answering events, throwing through failure when the expected event did not come.

```mermaid
sequenceDiagram
Caller->>Host: writeFile
Host->>KernelProgram: dispatch write event
KernelProgram->>Host: file written emit
Host->>Caller: done
```

```mermaid
flowchart LR
A[Project root] --> B[programText]
B --> C[resolveProgramFile]
C --> D[KernelProgram]
D --> E[WorkspacePort]
```

## How the crate uses it
Lines: 153-153
createProgramHandlers calls kernelWorkspaceHost, workspacesRoot and workspaceBucketFromEnv, and the package index and tsup config expose this file as its own entry.
