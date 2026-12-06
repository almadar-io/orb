## What this file is for
Lines: 1-7
This file defines the secret seam: the trait through which a host hands the kernel a credential by name, plus the operations a credential store reports. The kernel never reads environment variables or files itself; it asks a SecretSource. The doc comment says the Credentials type, defined elsewhere, implements it.

SecretSource is a trait with Send and Sync as supertraits, meaning every implementor must be safe to move and share across threads, so a kernel can hold it behind an Arc. The one required method is secret, which takes a name and returns Result of Option of String: an error string, a missing value as None, or the value.

## Default methods for derived and per-user secrets
Lines: 8-41
Most of the trait is default methods, which an implementor may override. A default method gives the trait a safe baseline, here usually a refusal. store_secret keeps a derived secret such as an OAuth token until a time to live passes, and by default returns an error saying the host keeps none. Parameters starting with an underscore are deliberately unused.

secret_of adds a principal, the signed-in user id. With None it falls back to the app-wide secret; with Some it returns the constant NO_USER_CREDENTIALS error, defined at the bottom of the file. label_of returns an account label that is not secret, defaulting to Ok None. store_secret_of mirrors secret_of by delegating to store_secret for the app-wide case. rotate_secret_of replaces a credential durably, such as a rotated refresh token, and refuses by default.

```mermaid
flowchart LR
A[secret_of] -->|no principal| B[secret]
A -->|principal| C[NO_USER_CREDENTIALS]
D[store_secret_of] -->|no principal| E[store_secret]
```

## Connect, forget and persist
Lines: 42-75
connect_of takes a CredentialGrant and returns a CredentialStanding or a ConnectFailure, all types from the credential_admin module. Its default builds a ConnectFailure of kind Unavailable with the NO_CONNECT message, so a host that cannot exchange an OAuth code says so as a typed error. forget_of drops a credential. persist_secret_of is a durable upsert, distinct from the expiring store_secret_of and from rotate_secret_of, and durable_credentials reports whether that works on this host.

credential_store_list reports store state without ever returning a value, and credential_env_tails reports the tails of names held in the host environment, defaulting to the Unsupported variant of EnvTails. The slice of String parameter shows borrowing a list without owning it.

## Store operations and mode
Lines: 76-107
credential_store_read reads from the store only. credential_store_write, credential_store_remove and credential_store_rotate default to the NO_STORE error from the base crate's credential_admin module, so a host with no store refuses writes. credential_mode and set_credential_mode manage the integrations flag, mock or real; the setter defaults to the NO_MANAGER error.

After the trait, the free function credential_status_connected decides whether a credential counts as connected: value.is_some_and with a closure, true when a principal is given or the value is non empty. NO_USER_CREDENTIALS is a private const string.

The rest of the crate uses this trait as the single seam for secrets; the implementors and callers sit in credentials, credential_store and the host modules, defined elsewhere.
