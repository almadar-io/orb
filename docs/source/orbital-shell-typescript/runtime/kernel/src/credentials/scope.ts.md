## What this file is for
Lines: 1-18
This module decides where a credential reference gets resolved from: an installed store, a per-tenant store, or the environment. It sits in the credentials folder of the TypeScript shell's kernel package and imports only the CredentialVault type from the vault file.

## Mode and the mode switch
Lines: 3-15
CredentialMode is a union of the literals mock and real. credentialModeFromEnv takes a record of optional strings and returns mock when ALMADAR_INTEGRATIONS_MODE equals mock or USE_MOCK_DATA equals true, else real. The CredentialModeControl interface has a readonly mode and a setMode method; it is the live switch the kernel's credential-mode asks reach.

## Module state and tenant scope
Lines: 17-48
Two module-level variables, installedStore and modeControl, start as null. They are set by install functions and read by getters, which makes them process-wide singletons. CredentialScopeStorage is an interface with a generic run method, where the type parameter T lets the callback's return type flow through, and a getStore method. A Node host installs AsyncLocalStorage behind it, because a browser has none.

installCredentialScopeStorage stores the storage. runWithCredentialScope runs a function as one tenant: it throws if no storage was installed, else delegates to its run. installModeControl and getModeControl set and read the switch.

## The installed store
Lines: 50-71
installCredentialStore sets the process-wide store, called once at boot. getInstalledCredentialStore returns it for the admin service. getEffectiveCredentialStore returns the tenant store when inside a scope, else the installed one, using optional chaining and the nullish coalescing operator. uninstallCredentialStore resets it for tests.

```mermaid
flowchart LR
A[installCredentialStore] --> B[Installed store]
C[runWithCredentialScope] --> D[Tenant store]
B --> E[getEffectiveCredentialStore]
D --> E
```

## Resolving a reference
Lines: 73-101
CREDENTIALS_SOURCE_ENV names the variable that selects store-only resolution, and HOST_SETTING_VARS is a ReadonlySet of names that always stay on the env. credentialsFromStoreOnly is true only when the variable equals store.

resolveCredentialRef is the one resolver. Its env parameter defaults to an empty object when process is undefined, else process.env, with typeof guarding against a missing global. Its order: a tenant store answers alone; with a principal, the installed store answers; otherwise the installed store, then, unless store-only mode applies to a non-host-setting name, the env.

```mermaid
sequenceDiagram
Caller->>resolveCredentialRef: ref
resolveCredentialRef->>Tenant store: resolve if scoped
resolveCredentialRef->>Installed store: resolve
resolveCredentialRef->>Env: read if allowed
```

## How the crate uses it
Lines: 101-101
Ports and services in the kernel call resolveCredentialRef to turn a reference into a secret. The host installs the store, the mode control and the scope storage. Those callers are defined elsewhere.
