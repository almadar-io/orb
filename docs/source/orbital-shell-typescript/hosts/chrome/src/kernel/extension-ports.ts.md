## What this file is for
Lines: 1-6
This file builds the secret ports of a browser-extension host that holds credentials. The header says the kernel's encrypted rows are kept in the browser's extension storage, and that a program only names a credential: the kernel resolves it here, and no value is ever answered to the program. It sits in the kernel folder of the Chrome host.

The import brings createBrowserSecretPorts, createSecretStore, CredentialVault and SecretPorts from the shell-web package. The type names are imported with the inline type keyword, so they vanish at build time.

## The options type
Lines: 7-14
ExtensionSecretPortsOptions is an exported interface with two fields. credentials is a Promise of a CredentialVault, so the vault can load asynchronously. provisioned is an optional readonly record of strings: credentials the build supplies, such as a client id, which are read only when the store holds none and only for the app-wide credential. Readonly on a record type forbids assignment to its keys.

## The factory
Lines: 15-28
createExtensionSecretPorts copies provisioned into a Map, using an empty object when it is absent. It then calls createSecretStore with a clock, Date.now, and an object with a store function and an async resolve method.

resolve awaits the vault and calls its resolve with the name and the principal. The nullish coalescing operator returns the held value, or falls back to the provisioned entry only when the principal is undefined. That makes the build-supplied fallback apply to the app-wide credential only.

The function returns an object spread of createBrowserSecretPorts with its secrets replaced by the new store. A later key in an object literal overrides an earlier one, so this swaps one port and keeps the rest.

```mermaid
flowchart LR
A[Options] --> B[createExtensionSecretPorts]
B --> C[createSecretStore]
B --> D[Browser secret ports]
C --> E[SecretPorts]
D --> E
```

## How the crate uses it
Lines: 28-28
The package index re-exports it, so an extension host calls it with its vault promise. Vault and store types are defined in the shell-web package.
