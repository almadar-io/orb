## What this file is for
Lines: 1-16
This file keeps the kernel's credential rows in a JSON file on disk, for the Node host. It sits in the node host of the TypeScript shell and implements the CredentialRowsPort type that the shell-runtime package defines. The layout is the one the native host writes, so one file serves both hosts.

The imports are the promise-based file system functions, two path helpers, and from core the EntityRowSchema, runRowWrite and the types EntityRow and JsonValue. Constants name the environment variable ALMADAR_CREDENTIALS_FILE, the default path under a dot almadar folder, and the entity name used for credential rows.

credentialsFilePath takes an env record and a working directory, both with default parameter values taken from the process. It returns the named path when it is set and not empty, else joins the working directory with the default. Default parameters are evaluated at call time, which makes the function easy to test with fake values.

## Serialising work through a gate
Lines: 17-30
A module-level Map called gates holds one object per file path. Each object has a tail field, a Promise that stands for the last queued operation. gateOf returns the existing gate or creates one holding an already resolved promise. Keeping this map at module level means every port over the same path in this process shares one queue.

isMissing checks that an error has a code property equal to ENOENT. The in operator narrows the type, so no cast is needed.

## Reading and writing the file
Lines: 31-66
fileCredentialRows returns the port. The doc comment lists its rules: a missing file means no rows, an unreadable file, bad JSON, a non-array or a row with no id is a failure, and writes go through a temporary file and a rename so a reader never sees half a file.

The read function is an async arrow. It reads the file as text and returns an empty array on a missing file, rethrowing other errors. It parses the text inside a try block and rethrows with a message that names the path. Then it validates with EntityRowSchema.array().safeParse, which returns a success flag instead of throwing, and finally finds the first row whose id is not a string. Each failure gives a distinct message, which is the error handling style of the file.

The write function creates the parent folder recursively, writes the pretty-printed rows to a temporary path, and renames it over the target. A rename on one file system is atomic.

## The change helper and the port
Lines: 67-98
change is a generic arrow function with a type parameter T. It receives a work function that maps the current rows to new rows, a result and a changed flag. It chains onto gate.tail with then, so operations run one after another. It writes only when changed is true. The gate tail is then replaced by a promise that swallows success and failure, so one failed operation does not block the queue, while the caller still gets the original promise next, which carries the error.

The returned object has list, create, update and delete. list waits for the gate, then reads. create appends the row. update maps rows, merging data over the matching row and forcing the id back, and reports changed only when some row matched. delete calls runRowWrite from core with a delete write, so the removal rules live in core, and reports whether the outcome kind is deleted.

```mermaid
sequenceDiagram
Caller->>Port: update id
Port->>Gate: queue work
Gate->>File: read rows
Gate->>File: write temp and rename
Port->>Caller: result
```

## How the crate uses it
Lines: 98-98
The Node host's host-ports file calls credentialsFilePath and fileCredentialRows to open the vault. The package index re-exports this file, so other hosts can reuse it.
