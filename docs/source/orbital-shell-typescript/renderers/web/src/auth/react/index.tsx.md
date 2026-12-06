## What this file is for
Lines: 1-41
This file is the React auth layer of the web renderer: a context provider that holds the signed-in user and the sign-in actions, hooks to read it, a dev persona helper, and the host sign-in handler for the kernel. It imports React hooks and types, zod, core types and a schema, the BrowserAuth and SignedInUser types from the shell-browser auth module, and the host ask error and request types from shell-runtime.

It re-exports BrowserAuth and SignedInUser with export type. AuthAuthority is an alias of core's ViewerAuthority. AuthContextValue is an interface of state and actions: the auth surface or null, the user, the authority, a loading flag, the last error, clearError, and eight async methods covering Google, email and password, sign-up, email links and custom tokens, and sign out. The context is made with createContext holding the value or undefined, and a constant holds the not-configured message. AuthProviderProps takes a connect function that returns a promise of an auth surface or null, and children.

## The AuthProvider
Lines: 42-121
AuthProvider is a function component with five useState hooks: auth, user, authority starting as pending, loading and error. A useEffect hook runs when connect changes. It uses a cancelled flag and an unsubscribe variable in its closure, and the cleanup function sets the flag and unsubscribes with optional call syntax. This pattern stops a late promise from setting state after unmount.

The effect calls connect and, when it resolves, stores the auth surface. A null result sets authority unavailable. Otherwise it subscribes with onUserChanged, passing one callback for a new user, which sets anonymous or authenticated, and one for errors, which sets failed. A catch handler also sets failed.

run is a useCallback helper that every action goes through: it reports the not-configured error when there is no auth, sets loading, clears the error, awaits the action in a try block, converts a thrown value to an error message, and clears loading in finally. useMemo builds the context value, with each action as a one-line arrow that calls run. The provider returns the context Provider element.

```mermaid
stateDiagram-v2
[*] --> pending
pending --> unavailable : no auth
pending --> anonymous : no user
pending --> authenticated : user signed in
pending --> failed : error
```

## Hooks and dev personas
Lines: 122-177
useOptionalAuth returns the context value or undefined outside a provider, and useAuth returns it or throws a clear error. Two zod schemas describe the server's answers: one for the personas list, whose items need an id and any extra fields checked by catchall with FieldValueSchema, and one for the sign-in answer with a custom token. The schema validates untrusted server JSON at the boundary.

DevPersonas is an interface of a list of UserContext values and a signInAs function. useDevPersonas takes an API base, reads signInWithCustomToken from useAuth, and loads personas in an effect with fetch, parsing the response with the schema and keeping an empty list on a non-ok answer. A cancelled flag guards the state update. signInAs posts the id to the persona sign-in hook, parses the token and signs in with it. The doc comment says these hooks answer only when the server runs on the auth emulator.

## Host sign-in
Lines: 178-233
FIREBASE_FAILURE_KIND is a readonly Record from Firebase error codes to the host failure kinds cancelled, denied, invalid and unavailable. userAnswer builds a HostSignInAnswer from the user and an id token, adding email and display name only when present, with conditional spreads.

hostSignIn takes a BrowserAuth and returns an async function from a HostSignInRequest to a HostSignInAnswer. It handles the session method by reading the current uid and id token and throwing a HostAskError of kind denied if there is none. For other methods it uses a try block and a chain of if statements on request.method: a Google credential without a viewer, Google, email, custom token, an email link send recognised with the in operator on continueUrl, and finally email link sign-in. The catch clause reads a string code from the error with checks, looks it up in the table, and falls back to unavailable, throwing a HostAskError. The request is a union, and each branch narrows it by its method field.

```mermaid
sequenceDiagram
Kernel->>hostSignIn: sign-in request
hostSignIn->>BrowserAuth: provider call
BrowserAuth->>hostSignIn: user or error
hostSignIn->>Kernel: answer or HostAskError
```

## How the crate uses it
Lines: 233-233
Apps wrap their tree in AuthProvider and read state with useAuth, and the web host passes hostSignIn to the kernel as its auth handler. The BrowserAuth surface and the host request types are defined in shell-browser and shell-runtime.
