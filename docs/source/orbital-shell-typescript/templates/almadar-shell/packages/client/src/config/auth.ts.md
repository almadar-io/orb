## What this file is for
Lines: 1-31

This module is the client's sign-in configuration. Its header explains the sources: the served file at the path __/firebase/init.json, which Firebase Hosting or orb serve provides, else the VITE_APP_FIREBASE variables of a Vite dev server. The local Auth emulator comes from that file or from VITE_FIREBASE_AUTH_EMULATOR_HOST. With no config at all the app runs signed out and every request is anonymous.

It uses zod, a runtime schema library. FirebaseWebConfigSchema is an object schema with a required non-empty apiKey and projectId and an optional authDomain. HostedConfigSchema extends it with an optional emulator host. The type z.infer derives the static TypeScript type from a schema, so the schema and the type never drift.

servedConfig caches a promise in a module variable with the nullish assignment operator. It fetches the file, returns the JSON if the response is ok, turns a network failure into null, and parses the body with safeParse, which returns a result object instead of throwing. The function yields the data or null.

## Emulator host and web config
Lines: 33-50

authEmulatorHost is async and returns a string or undefined. It prefers the served value, otherwise the environment variable, which it copies into a variable annotated as optional string.

webConfig returns the Firebase web config or null. With a served config it copies the key, project and optional domain using a conditional spread so an absent domain stays absent. Otherwise it parses the three environment variables through the schema; success gives the data and failure gives null.

```mermaid
flowchart LR
A[init.json] --> C[webConfig]
B[VITE variables] --> C
A --> D[authEmulatorHost]
B --> D
```

## Connecting and headers
Lines: 52-90

A declare global block augments the Window interface with an optional almadarAuth object, which lets a verifier sign the page in as a dev persona on the emulator. Interface merging adds fields to an existing global type.

connectAppAuth caches a promise. It waits on webConfig and authEmulatorHost together with Promise.all and destructures the pair. With no config it warns and resolves to null. Otherwise it calls connectAuth with an app name, the config and the emulator host if any, and when an emulator is present installs the window helper that signs in with a custom token. It returns the auth object.

authHeaders awaits the auth, gets the ID token if there is one, and returns a record of JSON content type plus an Authorization bearer header while signed in.

```mermaid
sequenceDiagram
participant C as Caller
participant A as connectAppAuth
participant F as connectAuth
C->>A: connect
A->>A: read config and emulator
A->>F: appName and config
F-->>A: BrowserAuth
A-->>C: BrowserAuth or null
```

## How the template uses it
Lines: 90-90

AuthContext.tsx passes connectAppAuth to the base provider, and PersonaSwitcher.tsx reads authEmulatorHost. The sign-in client itself is defined in the shell-web package.
