## What this file is for
Lines: 1-30

This module is the script of the desktop host's sign-in page. The header describes the RFC 8252 loopback flow: the native app opens the page in the system browser with the loopback port it listens on and a one-time state; the viewer signs in with Google; the page form-POSTs the state and the tokens to a local address where only that app is listening. No program runs here, and the tokens never enter a URL, so they cannot leak through history or logs.

Two regular expressions validate the inputs: PORT accepts four or five digits, and STATE accepts 22 to 128 characters from a URL-safe alphabet. show writes a message into the status element if it exists. postToApp builds a form with the POST method and an action pointing at the loopback address and callback path, adds one hidden input per field from Object.entries of a Record of strings, appends the form to the body and submits it. A real form post is used so the tokens travel in the body.

## Starting the flow
Lines: 32-63

start reads the query parameters with URLSearchParams and defaults missing ones to empty strings. It rejects a port that fails the pattern or lies outside 1024 to 65535, or a bad state, with a message. It then awaits connectAppAuth from the config module and reports when sign-in is not configured.

It finds the sign-in button, shows a prompt and unhides the button. The click handler runs an immediately invoked async function, wrapped in void, because an event listener cannot be async in a useful way. Inside, it hides the button, awaits googleDeviceCredential for the id token and refresh token, shows success, and posts to the app. A catch block restores the button and shows the error message, using instanceof Error to read a message safely and String otherwise.

```mermaid
sequenceDiagram
participant A as Native app
participant P as This page
participant G as Google
A->>P: open with port and state
P->>G: sign in
G-->>P: tokens
P->>A: form POST to loopback
```

## How the template uses it
Lines: 63-65

The last line calls start. The page is built from native-sign-in.html, which vite.config.ts lists as a second build input, and the auth helper is in config/auth.ts.
