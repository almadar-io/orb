## What this file is for
Lines: 1-62

This Kotlin file is the Android shell's native sign-in client. It talks to the identity provider's REST API (Firebase Identity Toolkit and Secure Token), holds the resulting session, and reports each change. It lives in the bridge folder of the Compose renderers and belongs to the package generated.patterns.core. The file itself says it never routes, hides or gates anything from auth state, which keeps it in line with the rule that hosts carry the kernel and do not decide behavior.

OrbitalAuthConfig is a data class holding an API key, a project id and an optional emulator host. Its two computed properties, identityToolkitBase and secureTokenBase, pick the emulator URL when a host is set and the production URL otherwise. The declared function in the companion object returns null when the build declares no provider, and lets a launch override win over the declared host. A data class gives value equality and copying for free, and a companion object holds what Java would make static.

OrbitalAuthSession is a serializable data class with the id token, refresh token, expiry in milliseconds and user id. OrbitalAuthException is a sealed class: its subclasses NotConfigured, Provider and Malformed are the only possible errors, so a caller can handle them exhaustively. AuthReply, AuthTransport and AuthSessionStore are small types that let the host supply the HTTP call and the storage, which keeps this class testable.

```mermaid
classDiagram
OrbitalAuthException <|-- NotConfigured
OrbitalAuthException <|-- Provider
OrbitalAuthException <|-- Malformed
```

## The OrbitalAuth class
Lines: 63-182

OrbitalAuth takes a nullable config, a transport, a store, a coroutine scope, and two injectable time functions with defaults (the clock and a delay). Injecting time as function parameters is how Kotlin code makes timers testable without a mock framework.

The session lives in a MutableStateFlow and is exposed as a read-only StateFlow through asStateFlow, so observers can collect it but cannot write to it. The onChange callback is marked Volatile so a write from one thread is seen by others, and it fires after every sign-in, refresh, restore and sign-out.

loadStoredSession reads the store and decodes it with runCatching, which turns a decoding exception into a null and ends the function quietly. signInWithPassword and signInWithCustomToken are suspend functions: each requires the config, builds a JSON body with buildJsonObject, posts it, converts the reply to a session and adopts it. refreshIfNeeded does nothing while enough lifetime remains, otherwise it posts a refresh grant and throws Malformed when a field is missing. signOut cancels the refresh job under a lock, clears the state, deletes the stored copy and notifies.

adopt stores the session when asked, then under the synchronized lock replaces the state and starts a new coroutine that sleeps until a minute before expiry and refreshes. The private post function sends the request, parses the body and maps a non-2xx status to a Provider exception carrying the provider's message. sessionFromSignIn validates the fields and takes the user id from the token's sub claim.

claimsOf in the companion object splits the JWT, pads the base64url payload, decodes it and parses the JSON. The comment says the server verifies the token and the client only reads it, as the web does.

```mermaid
sequenceDiagram
Caller->>OrbitalAuth: signInWithPassword
OrbitalAuth->>AuthTransport: send POST
AuthTransport->>OrbitalAuth: AuthReply
OrbitalAuth->>AuthSessionStore: write session
OrbitalAuth->>Caller: onChange session
```

## OrbitalSessionBinding and use in the crate
Lines: 183-199

OrbitalSessionBinding wraps a setToken function that the host passes in. Its apply method pushes the id token (or null) into the request plumbing and returns true when the user id differs from the last one. The comment points to EXEC-IDENTITY-4: the host passes the credential as data and the server binds the identity. What an identity change repaints is left to the host.

The rest of the shell wires these pieces together. The sign-in screen file and the kernel bridge are defined elsewhere, so how they call OrbitalAuth is not visible here.
