## What this file is for
Lines: 1-34
This module is the bridge between the mobile hosts' native sign-in code and the Dioxus loop. On Android a Java class uses Credential Manager and Firebase Auth, and on iOS an Objective-C file uses GoogleSignIn and Firebase Auth. Both give back a Firebase ID token like the web host. The outcomes arrive on the platform's thread, so each is queued and the layout is woken, and the Dioxus thread drains the queue where the client kernel lives. An inner cfg attribute restricts the whole file to Android and iOS.

SignInEvent is an enum with four variants: Token holds an optional string, SignedIn holds a uid, email, display name and ID token, Failed holds a kind and message, and SignedOut. Derives give it Debug, Clone and equality.

EVENTS is a static Mutex wrapping a VecDeque, a queue with cheap pushes at one end and pops at the other. push locks and appends, then calls wake_layout so the UI loop runs. drain locks and collects everything with drain, returning an empty Vec if the lock is poisoned.

```mermaid
sequenceDiagram
participant P as Platform thread
participant Q as EVENTS queue
participant D as Dioxus loop
P->>Q: push event
P->>D: wake_layout
D->>Q: drain
```

## Helpers
Lines: 36-52
kind_of maps a string to one of four static strings with a match, so the Failed variant can hold a static str and an unknown kind becomes unavailable. signed_in matches on a pair of options: with both a uid and a token it pushes SignedIn, otherwise it pushes a Failed event. The pub use at the end exposes request_sign_in and request_sign_out from whichever platform module compiled.

## The Android side
Lines: 54-139
The Android module keeps a OnceLock holding the Java VM and a global reference to the class. call attaches the current thread, calls a static Java method with no arguments, and turns errors into strings with map_err and the question mark operator. request_sign_in and request_sign_out call signIn and signOut.

The functions with no_mangle and extern system are exported with names that the Java virtual machine looks up for native methods. Each receives a JNIEnv and Java strings. text converts a Java string into an Option String, treating null and empty as None. nativeInstall stores the VM and class, and the other functions push the matching events: token, signed in, failed and signed out.

## The iOS side
Lines: 141-194
The iOS module declares two functions in an extern C block, implemented in the template's Objective-C file or a stub. Calling a foreign function is unsafe, and each call carries a SAFETY comment saying why it is sound. request_sign_in and request_sign_out call them and return Ok.

text reads a C string pointer: null gives None, otherwise CStr::from_ptr reads it and to_string_lossy makes an owned String. The exported extern C functions orbital_sign_in_token, signed_in, failed and signed_out are called from Objective-C and push events like the Android ones.

```mermaid
flowchart LR
A[Android JNI] --> C[push]
B[iOS extern C] --> C
C --> D[EVENTS queue]
```

The shell code on mobile calls request_sign_in and drain to drive the sign-in flow for the OrbitalSignIn template.
