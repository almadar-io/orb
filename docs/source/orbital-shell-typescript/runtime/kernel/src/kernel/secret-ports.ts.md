## What this file is for
Lines: 1-8
This file holds the host ports behind the kernel's secret, random and credential asks: the secret store, the random byte source and the credential administration port. The header notes the http effect is retired, since HTTP is now written in .lolo over os operations, so nothing here moves HTTP bytes. It imports helpers from core, the credential scope functions, and types from the vault and wire modules.

## Port interfaces
Lines: 10-76
SecretStore is an interface with get, set, forget and optional rotate, persist, label and durable methods. The principal parameter is the signed-in user's id for a user-scoped credential, which the kernel sets from the dispatch, never the program. userCredentialKey builds the storage key. RandomSource is a function type from a byte count to a Uint8Array.

CredentialAdminPort holds raw list, read, write, remove, rotate, mode and setMode methods. The comment says it decides nothing: the role gate, the declared-name check and the masking belong to the kernel. EnvTailsPort and envTailsOf produce the name and last four characters of environment variables, giving last4 only from eight characters up, using Array.from so characters are counted by code point. CredentialConnectPort answers a connect ask.

```mermaid
classDiagram
SecretPorts --> SecretStore : secrets
SecretPorts --> CredentialAdminPort : credentials
SecretPorts --> RandomSource : random
```

## SecretPorts and the store factory
Lines: 78-184
SecretPorts bundles random, secrets and optional credentials, env and connect. SecretPortsOptions is the same with all fields optional plus tokenPost. SecretStoreHost says where durable credentials live, and installedSecretsHost is a constant implementing it through the scope module.

createSecretStore returns a SecretStore with a closure state. Minted values, which carry an expiry, are kept in Maps: one for the environment and a WeakMap from each vault to its own map, so a vault's cache dies with it. get checks the minted cache and its expiry, then tries the vault's resolveFresh with the token post when available, then falls back to the host's resolve. set stores or forgets a value by time to live. rotate, persist, label, durable and forget forward to the vault and clear the cache first, and the first two throw when the host keeps no store.

```mermaid
flowchart LR
A[SecretStore get] --> B[Minted cache]
B --> C[Vault resolveFresh]
C --> D[Host resolve]
```

## Connect and admin ports
Lines: 186-229
createCredentialConnectPort returns an async function that reads the effective store and returns an unavailable error when there is none, else calls store.connect with the grant and the host's post. createCredentialAdminPort builds the admin port over the installed store and mode control. Each method forwards to the vault. setMode validates the string against mock and real before calling the control.

## Random bytes and encodings
Lines: 231-266
systemRandom uses crypto.getRandomValues. RANDOM_BYTES_MAX is 1024. binary turns bytes into a string, base64Standard uses btoa, and base64Url swaps characters and strips padding with replaceAll. randomBytesPayload validates the key and the count, which must be an integer from 1 to the maximum, and returns the value with an optional key echoed back.

## Credential effect payloads and port factories
Lines: 268-328
signedIn and credentialName throw descriptive errors for a missing viewer or a non-string credential. credentialStatusPayload reads the identity with a core helper, checks whether the stored value counts as connected, and fetches the label. credentialForgetPayload forgets the signed-in viewer's credential and answers connected false.

createSecretPorts fills defaults from options and adds a connect port when a token post is given. browserSecrets is a store whose methods all throw, because a browser holds no credential, and createBrowserSecretPorts pairs it with the system random source.

The host file in this folder reads these ports to answer the kernel's secret, random and credential asks, and the credentials folder supplies the vault they use.
