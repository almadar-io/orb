## What this file is for
Lines: 1-70
This Swift file is the iOS shell's native sign-in layer. It sits in the bridge folder of the SwiftUI renderers and talks to the identity provider's REST API, the platform twin of the browser auth package. It performs the provider call, holds the session and reports each change. It never routes, hides or gates anything from auth state.

OrbitalAuthConfig is a struct that conforms to Equatable. It holds the api key, the project id and an optional emulator host, all declared by the build through Info.plist keys. The computed properties identityToolkitBase and secureTokenBase use Optional map: if an emulator host exists, the closure builds an http URL for it, and otherwise the nil-coalescing operator supplies the real https address. The static function declared returns an optional config: a guard statement with several conditions exits early when a key is missing or empty, and the DEBUG launch override wins over the plist host.

OrbitalAuthSession is a Codable struct with the id token, refresh token, expiry date and uid. Codable lets the compiler synthesize JSON encoding and decoding. OrbitalAuthError is an enum that conforms to LocalizedError, and errorDescription uses a switch over its four cases, binding associated values such as the provider message.

```mermaid
flowchart LR
A[AuthConfig] --> B[OrbitalAuth]
C[AuthTransport] --> B
D[AuthSessionStore] --> B
B --> E[AuthSession]
```

## Transport and storage protocols
Lines: 53-101
AuthTransport is a protocol with one async throwing method that takes a URLRequest and returns the body and the status code. URLSessionAuthTransport is the real implementation and calls URLSession.shared. Because OrbitalAuth depends on the protocol and not the struct, tests can substitute a fake. This is protocol-based dependency injection.

AuthSessionStore is a second protocol with read, write and delete. KeychainSessionStore implements it with the Security framework. A private computed query dictionary names the generic password class, the service and a fixed account. Reading adds return-data and match-limit keys and calls SecItemCopyMatching, which fills an inout CFTypeRef. Writing deletes first, then adds the data with the after-first-unlock, this-device-only accessibility, so the token is never synced off the device. A nonzero status becomes a thrown OrbitalAuthError.provider.

## The OrbitalAuth class
Lines: 103-175
OrbitalAuth is a final class marked as unchecked Sendable. The mark tells the compiler that the author guarantees thread safety by hand, here with an NSLock that guards the current session and the refresh task. The initializer takes the config, the transport, the store and two closures, now and sleep, with default values. Injecting the clock and the sleep function makes the refresh timing testable without real waiting.

The session property takes the lock, and defer releases it on exit. onChange is an optional closure fired after each change. loadStoredSession decodes a stored session and adopts it without persisting again. The two signIn overloads, one for email and password and one for a custom token, build an AnyCodable body, post it to the matching endpoint and adopt the session built from the reply. AnyCodable is defined elsewhere in the bridge.

refreshIfNeeded checks whether fewer than margin seconds remain, posts the refresh token to the secure token endpoint, reads the new values from the reply and adopts the result. signOut cancels the refresh task, clears the session under the lock, deletes the stored copy and calls onChange with nil.

```mermaid
sequenceDiagram
participant V as View
participant A as OrbitalAuth
participant T as Transport
participant S as Store
V->>A: signIn
A->>T: send request
T->>A: data and status
A->>S: write session
```

## Private helpers and token claims
Lines: 177-229
requireConfig turns a nil config into a thrown notConfigured error. adopt optionally persists the session, computes how long to wait until a minute before expiry, stores the session under the lock and starts a new Task that sleeps and then refreshes. The task captures self weakly to avoid a retain cycle, and a failed sleep, such as a cancellation, ends the task quietly.

post builds a POST URLRequest with a JSON body, sends it through the transport, decodes the reply and checks that the status is in 200 up to 300. Errors from the provider are read from the reply's error message path. The static session(fromSignInReply:now:) validates the fields of a sign-in reply. claims(ofIdToken:) splits the JWT on dots, converts the base64url payload to standard base64 by swapping characters and padding with equals signs, then decodes it. The comment says the server verifies the token and the client only reads it.

## The session binding
Lines: 231-254
BearerSink is a class-only protocol, written as AnyObject, with setAuthToken. OrbitalSessionBinding holds a BearerSink and the last uid. Its apply method passes the id token to the sink and returns whether the uid changed, marked discardableResult so callers may ignore the answer. The comment states that the host passes the credential as data and the server binds the identity, as the execution semantics rule EXEC-IDENTITY-4 says. Who uses this class is defined elsewhere: the view model in the bridge reads session, onChange and signIn, and the sign-in view calls them.
