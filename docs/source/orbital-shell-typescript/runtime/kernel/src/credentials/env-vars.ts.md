## What this file is for
Lines: 1-21
This small file names the environment variables that protect the credential store of the TypeScript shell's kernel. It lives in the credentials folder and holds constants and one function; it has no imports.

## The master key names
Lines: 1-5
CREDENTIAL_MASTER_KEY_ENV is an exported constant holding the name of the variable that carries the 64-character hex AES-256 master key. CREDENTIAL_PREVIOUS_MASTER_KEY_ENV names the variable for the previous key during a rotation window, in which a rotate step re-encrypts every row under the current key before the old key is retired. A const string has a literal type, so the compiler knows the exact text.

## Bootstrap secrets
Lines: 7-12
STORE_BOOTSTRAP_ENV_VARS is a ReadonlySet of strings built from the two names. ReadonlySet is a type that hides the mutating methods, so code can only check membership. The comment explains why these never enter store custody: they decrypt the store, so keeping them inside it would be circular.

## The fork environment
Lines: 14-21
allCredentialEnvVars returns a new Set copied from the bootstrap set. Returning a copy means a caller can change its result without altering the shared constant. The comment says a forked verify or harness process must not inherit these variables, and that a program's own credentials live in the store, not in the fork's environment.

```mermaid
flowchart LR
A[Master key name] --> C[Bootstrap set]
B[Previous key name] --> C
C --> D[allCredentialEnvVars]
```

## How the crate uses it
Lines: 21-21
Other credentials files, such as the vault, read these names to find the key and to keep the keys out of the store. Those files are defined elsewhere.
