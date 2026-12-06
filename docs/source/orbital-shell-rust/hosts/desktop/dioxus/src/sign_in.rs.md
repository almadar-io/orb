## What this file is for
Lines: 1-61
This file is the desktop host's sign in, built on the loopback flow of RFC 8252. The doc comment explains the design: a native desktop app has no Firebase SDK, so the host opens the app's hand-off web page in the system browser with a loopback port and a one time state. The page signs the viewer in with the web SDK and posts the ID token and refresh token back. The host keeps the refresh token and renews the ID token. The kernel and core know no provider, and the file is std only with the transport passed in, so tests run with default features.

Three data types are declared with derive for Debug, Clone, PartialEq and Eq: DeviceTokens with an id token and a refresh token, Renewed with the new pair and the lifetime in seconds, and Viewer with a uid, an optional email, an optional display name and an expiry. Viewer::answer builds the answer value for the auth sign in ask. It inserts uid, and email and displayName only when present, using if let on a reference to an Option. The token never enters the answer.

new_state fills 32 bytes from the operating system's random source with getrandom and encodes them as base64url, mapping the error to a String with map_err. sign_in_url trims a trailing slash from the site and builds the hand-off page address with the port and state.

```mermaid
flowchart LR
A[new_state] --> B[sign_in_url]
B --> C[system browser]
C --> D[accept_callback]
D --> E[DeviceTokens]
```

## Accepting the callback
Lines: 63-126
RETURNED and REFUSED are const HTML pages shown to the browser. accept_callback takes a TcpListener, the expected state and a time limit. It sets the listener to non blocking and loops on accept. A match on the Result uses guards: a WouldBlock error before the deadline sleeps 50 milliseconds and tries again, a WouldBlock after the deadline gives up with a message, and any other error is returned. break with a value turns the loop into an expression that yields the stream.

Once a connection arrives it reads the form and checks the tokens, sets the HTTP status to 200 or 400, and writes a hand written HTTP response whatever the outcome, then returns the outcome. The write result is ignored with let underscore, since nothing can be done if the browser has gone.

read_form wraps a clone of the stream in a BufReader, checks that the request line starts with POST /callback, parses the content length from headers, refuses a body over 64 KiB, reads exactly that many bytes, and parses the body with form_urlencoded into owned pairs. tokens_of finds fields with a closure, requires the state to equal the expected one, and requires both tokens, otherwise it returns an error string. Checking the state stops a forged post from another page from handing over tokens.

## Refreshing tokens
Lines: 128-175
site_api_key parses the site's served firebase init JSON and returns apiKey, using a chain of get, and_then, filter and map, and an error if it is missing or empty. refresh_request builds the token URL and a form body with form_urlencoded::Serializer. The caller posts it with its own HTTPS transport, so this function does no network I/O.

parse_refresh parses the answer, turns an error record into an error naming why, and then reads id_token, refresh_token and expires_in, where expires_in arrives as text and is parsed to a number. A match on a tuple of three Options builds Renewed only when all three exist.

viewer_of splits the ID token on dots. A let else with a tuple pattern of four Options requires exactly three segments, because the fourth next must be None. It decodes the middle segment from base64url, parses the claims as JSON and reads sub, email, name and exp. The token is not verified here, and the doc comment says the server verifies it.

```mermaid
sequenceDiagram
participant H as host
participant S as site
participant G as token service
H->>S: GET firebase init
S-->>H: api key
H->>G: POST refresh token
G-->>H: new token pair
```

## The desktop glue
Lines: 177-287
The module desktop is compiled only with the native-sign-in feature and not on Android or iOS. It uses super::* to reuse the std functions above. Constants set the sign in time limit to 300 seconds, renew ahead by 300 seconds, the token origin, and the keychain service name. A static OnceLock holds the site and another holds a shared AtomicBool saying whether a viewer is signed in. OnceLock sets a value once, and get_or_init creates it at first use.

sign_in binds a loopback listener on port zero, so the system picks a free port, draws a state, opens the system browser with the webbrowser crate, waits for the callback, and returns the viewer and the tokens. renew fetches the site's firebase init with ureq, builds the refresh request and posts it, reading the body even for an error status so the message is shown. remember, recall and forget keep the refresh token in the operating system keychain with the keyring crate, under the site name.

keep_fresh spawns a thread that loops. Each round computes how long until shortly before expiry, using saturating_sub so the time never goes below zero, sleeps at least one second, stops if the viewer signed out, renews, updates the kernel's bearer with set_bearer, and stores the new refresh token. If renewal fails it logs, clears the bearer and ends the thread.

## Tests and how the crate uses it
Lines: 289-391
The tests cover the state length and alphabet, the sign in URL, a callback that times out, a correct callback on a real loopback socket with a browser thread posting the form, and controls where the state is forged or a token is missing, which return 400. They also cover reading the api key, the refresh request and answer, and the viewer read from an unsigned token, which also checks that the answer never contains the token.

Other files in the crate call the desktop module to answer an auth sign in ask and to set the kernel's bearer. The kernel and the host protocol that carry the ask are defined elsewhere.
