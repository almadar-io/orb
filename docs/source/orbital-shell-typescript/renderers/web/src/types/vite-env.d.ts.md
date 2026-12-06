## What this file is for
Lines: 1-1

This ambient declaration file types the environment variables that the bundler exposes through import.meta.env. Its first line is a triple-slash reference to the vite client types, which brings in Vite's own definitions of import.meta.

## The env interface
Lines: 3-8

ImportMetaEnv is declared as an interface with three readonly optional string fields: VITE_API_URL, VITE_WS_URL and VITE_FIREBASE_PROJECT_ID. A comment invites adding more. Vite only exposes variables whose names begin with VITE_, and each value arrives as a string or is absent, so the fields are optional strings.

## Merging into ImportMeta
Lines: 10-12

ImportMeta is declared again with a readonly env field of type ImportMetaEnv. Because this file has no import or export, it is a global script, and interfaces declared here merge with the existing global ImportMeta interface. Declaration merging combines same-named interfaces, so code that reads import.meta.env.VITE_API_URL gets the string or undefined type, and a misspelled name is a compile error.

```mermaid
flowchart LR
A[ImportMetaEnv] --> B[ImportMeta env]
```

Code in the renderer that reads the API URL, the web socket URL or the Firebase project id from the environment relies on these declarations. The values are supplied by the bundler at build time.
