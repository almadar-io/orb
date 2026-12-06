## What this file is for
Lines: 1-72
This file is the browser host's sign-in layer, a thin wrapper over Firebase Auth. It imports from the firebase app and auth packages, Zod, and JsonValueSchema, toPayloadValue and JsonObject from the core package. The header of each interface explains the design.

BrowserAuthConfig holds an appName that is distinct per signed-in surface so two apps on one page never share a session, an API key, a project id, an optional auth domain, an optional tenant id, an optional emulator host and a persistence choice of local or memory. SignedInUser holds uid, optional email, name and photo, and a claims object of JSON.

BrowserAuth is an interface that lists what one sign-in surface can do: currentUid, signInWithCustomToken, signInWithEmail, signUpWithEmail, signInWithGoogle, googleCredential, googleDeviceCredential, email-link sign-in methods, idToken, onUserChanged and signOut. Methods returning Promise are asynchronous, and onUserChanged returns an unsubscribe function. The comments explain two special Google flows: googleCredential signs in on a separate in-memory session and signs out once the ID token is read, so the page's own viewer never changes, and googleDeviceCredential also returns the refresh token for a native desktop host.

## Helpers
Lines: 73-116
ClaimsSchema is a z.record of JSON values. signedIn is an async function that awaits user.getIdTokenResult and builds a SignedInUser. It adds email, name and photo only when they are not null, using conditional spreads of an empty object, and parses the claims through ClaimsSchema after toPayloadValue converts them. appFor looks for an existing Firebase app by name with getApps().find and otherwise calls initializeApp with the config, so repeated calls reuse one app.

googleProvider makes a GoogleAuthProvider and, for the credential purpose, sets the prompt parameter to select_account so Google always asks which account. The comment says a credential sign-in picks whose identity a guest gets. idTokenOf waits for authStateReady and returns the current user's ID token or undefined. The comment explains why: before Firebase restores a saved session, currentUser is null even for a signed-in viewer. Its parameter type is a small structural type, so tests can pass a fake.

sideSession creates a second Auth from an app named with a suffix, sets the tenant, connects the emulator if configured and not yet connected, and sets in-memory persistence.

```mermaid
flowchart LR
A[BrowserAuthConfig] --> B[appFor]
B --> C[getAuth]
C --> D[sideSession]
C --> E[connectAuth]
```

## connectAuth
Lines: 117-196
connectAuth is async and returns a BrowserAuth. It gets the Auth for the config, sets the tenant, connects the emulator when a host is configured and the emulator is not already attached, and sets persistence to memory or browser local storage. The returned object implements each method with an object literal of methods. Sign-in methods call the matching Firebase function and pass the resulting user to signedIn. signUpWithEmail creates the user and optionally sets the display name with updateProfile. Both Google credential methods use a side session, read the tokens, call signOut on the side session and return.

onUserChanged wraps onIdTokenChanged with a generation counter. Each change increments generation, and a claims result that resolves after a newer change, or after unsubscribing, is dropped because current no longer equals generation. This guards against out-of-order async results. The returned function bumps the counter and stops the listener. void marks a promise deliberately not awaited, and errors are converted to Error objects.

```mermaid
sequenceDiagram
Page->>BrowserAuth: signInWithGoogle
BrowserAuth->>Firebase: signInWithPopup
Firebase-->>BrowserAuth: user
BrowserAuth-->>Page: SignedInUser
```

The host's other files and the generated web client call connectAuth. The Rust kernel never sees this code; it only receives the ID token the page attaches to requests.
