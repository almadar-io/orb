## What this file is for
Lines: 1-12
This file supplies a master key for the credential store of a development host. It sits in the Node host. The imports are randomBytes from node crypto, four synchronous file functions and join from path. Two constants name the key file, and a regular expression that accepts exactly 64 lowercase hex digits, the text form of a 32 byte key.

The doc comment states the policy: read the key from the file in the given directory, create it there on first use with owner-only access, and refuse under NODE_ENV production, where the key must come from the platform secret store.

## loadOrCreateDevMasterKey
Lines: 13-27
The function takes a directory and returns a string. It first throws an Error when the environment says production, so a generated key cannot leak into a real deployment. Throwing is the error handling here: the caller gets no key at all.

If the key file exists, it reads it, trims it, and tests it against the hex pattern, throwing a message that names the path when it is malformed. Otherwise it creates the directory recursively, generates 32 random bytes as hex, and writes the key plus a newline with mode 0o600 and the flag wx. The wx flag means write and fail if the file already exists, which avoids overwriting a key created by a racing process. The mode 0o600 is an octal literal giving read and write to the owner only.

```mermaid
flowchart LR
A[Call] --> B[Production check]
B --> C[Key file exists]
C -->|yes| D[Validate hex]
C -->|no| E[Generate and write]
D --> F[Return key]
E --> F
```

## How the crate uses it
Lines: 27-27
The package index re-exports it. Which code calls it is defined elsewhere; the other half of the policy, the environment variable ALMADAR_CREDENTIAL_MASTER_KEY, is named in its error message and read in the host ports file.
