## What this file is for
Lines: 1-21
This module lets the browser keep the last identity frame its kernel folded and seed the next visit's kernel with it, so a page's first render knows the viewer before the server's first frame arrives. The header sets limits: it is a display value only, the kernel takes it only while no server frame has set one, the first server frame replaces it, a signed-out frame deletes it, and a kv failure is a miss that never blocks the boot. A reference to an execution-semantics rule is named in the header, but the rule text is elsewhere.

It imports the KvHostPort type from the shell-browser kv module. IdentityKernel is a small interface with two methods, seedIdentity and sessionIdentity, so the file depends only on what it needs. Two constants name the store and the key. signedIn parses the identity JSON into a typed object where user is optional and may be null, and returns true when a user is present.

## Seeding the kernel
Lines: 22-28
seedCachedIdentity is async. It asks the kv port to answer a kv/get for the store and key. The answer is a union with an ok or an error field, and the check with the in operator, 'ok' in read, narrows to the success case; an error is treated as a miss and returns quietly. It then checks the stored value shape: not null, an object, not an array, found equal to true, and a string value. Only then does it call kernel.seedIdentity with the string.

## Keeping the identity
Lines: 29-41
identityKeeper returns an async function, a closure that remembers the last kept string. After each fold, the function reads the kernel's session identity. If it is undefined or equal to the one kept, it returns false and does nothing. Otherwise it stores the new value, writes it with kv/put when the identity has a signed-in user, deletes it with kv/delete otherwise, and returns true. Comparing against the remembered string avoids a write on every fold.

```mermaid
sequenceDiagram
participant B as Browser boot
participant K as Kernel
participant S as kv store
B->>S: kv/get identity
S->>B: stored identity
B->>K: seedIdentity
K->>B: sessionIdentity after fold
B->>S: kv/put or kv/delete
```

The web client boot code, defined elsewhere, calls both functions around kernel start and each fold.
