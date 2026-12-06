## What this file is for
Lines: 1-6
This file installs the Node-specific ports that the shell-runtime package leaves open, mainly the credential scope storage and the durable credential vault. It sits in the Node host. It imports AsyncLocalStorage from node async_hooks, several names from shell-runtime, and the credential rows helpers from its sibling file.

nodeCredentialScope returns a new AsyncLocalStorage of CredentialVault, typed as the CredentialScopeStorage interface. AsyncLocalStorage keeps a value alive across awaits within one logical request, which is how a per-tenant vault can be chosen without passing it through every call.

## Installing the Node ports
Lines: 7-24
A module-level boolean installed makes installNodeHostPorts idempotent: the first call sets it and installs the scope storage with installCredentialScopeStorage, later calls return at once. The options interface NodeCredentialVaultOptions has a required kernel of type CredentialVaultModule, and optional env and cwd that default to the process values.

## The durable vault
Lines: 25-44
installNodeCredentialVault is async and returns a Promise of a CredentialVault or null. It reads the master key from the environment by the constant CREDENTIAL_MASTER_KEY_ENV, and answers null when there is no key, meaning the host has no store. It reads the previous key, used in a rotation window.

It then calls CredentialVault.open with a new kernel vault object, built from the master and the previous key, where an empty previous key counts as absent, and with the file rows port from the credential-rows file. The result is installed as the process-wide store with installCredentialStore and returned. The doc comment says a bad key or unreadable row rejects.

```mermaid
flowchart LR
A[Env master key] --> B[Kernel vault]
C[Credential rows file] --> D[Vault open]
B --> D
D --> E[Installed store]
```

## How the crate uses it
Lines: 44-44
The package index re-exports both functions, so a Node server calls them at startup. The vault classes and constants are defined in shell-runtime and the kernel package.
