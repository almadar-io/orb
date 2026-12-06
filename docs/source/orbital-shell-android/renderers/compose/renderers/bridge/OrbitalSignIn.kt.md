## What this file is for
Lines: 1-64

This file gives the Android app its sign-in screen and the platform pieces that OrbitalAuth needs. OrbitalAuth, defined in OrbitalAuth.kt, is platform-neutral and asks for a transport and a store; here those are implemented with OkHttp and the Android Keystore, and a Compose screen is built over them.

SignInIds is an object of const val strings. A const val is fixed at compile time, and these ids are attached to elements with testTag so UI tests can find them. OkHttpAuthTransport implements the AuthTransport interface. Its send function is a suspend function that switches to the IO dispatcher with withContext, builds a request, runs it and returns an AuthReply holding the status code and the undecoded body. The use call closes the response when the block ends, which is Kotlin's version of try with resources. The comment says OrbitalAuth owns every parse.

## Encrypted session storage
Lines: 65-125

KeystoreSessionStore implements AuthSessionStore. It keeps the session in private SharedPreferences, encrypted with AES in GCM mode under a key that lives in the Android Keystore. The private key function loads the keystore, returns the existing key through a safe cast and early return, and otherwise generates a non-exportable key from a KeyGenParameterSpec builder.

write creates a cipher in encrypt mode, encrypts the JSON bytes, and stores the base64 of the initialization vector and the ciphertext joined by a colon. read splits the entry, decrypts it inside runCatching, and on any failure deletes the entry and returns null. This follows the class comment that an entry which no longer decrypts is dropped and never surfaced. A private companion object holds the constants, so they are invisible outside the class.

orbitalAuthConfig reads three manifest meta-data values and passes them to OrbitalAuthConfig.declared with the launch override. Nothing is inferred; if the build declares no provider, the result is null.

```mermaid
flowchart LR
A[OkHttpAuthTransport] --> D[OrbitalAuth]
B[KeystoreSessionStore] --> D
C[orbitalAuthConfig] --> D
```

## The sign-in screen
Lines: 126-198

OrbitalSignInScreen is a composable taking the generated OrbitalViewModel, which is defined elsewhere. It reads theme colors from a composition local, collects the auth session flow into Compose state with collectAsState, and keeps email, password, failure and busy as remembered mutable state. The by delegate lets them be read and assigned as plain variables.

A local function run launches a coroutine on the scope from rememberCoroutineScope. It clears the failure, marks busy, calls the given suspend lambda, and catches OrbitalAuthException and IOException to show a message. It clears busy afterward, so the button comes back.

The layout is a scrolling Column. A when expression picks one of three bodies: a note that sign-in is not configured, a signed-in view showing the user id with a sign-out button that calls the view model, or the form of two OutlinedTextField fields and a button. The password field uses PasswordVisualTransformation. The failure text, when not null, is shown through a let call. The comment says the screen only collects input and shows the outcome, and a failure signs nothing in.

The host's route table, defined elsewhere, mounts this screen at the sign-in route named in the header comment.
