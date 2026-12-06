## What this file is for
Lines: 1-15

This module holds the build-time configuration of the Firebase project the extension signs in against. The first comment says it reads VITE_ environment variables at build, and that when they are absent the host supplies no provisioned id, sign-in or keyed fetch.

KnowledgeConfig is an interface of three strings: baseUrl, apiKey and googleClientId. env is import.meta.env, Vite's build-time environment object. knowledgeConfig has type KnowledgeConfig or null and is set by a conditional expression: only when all three variables are present does it build the object, otherwise null. A union with null makes absence explicit in the type, so every use must check it.

## What the host supplies
Lines: 17-35

ExtensionHostConfig describes what the host gives to a program that names credentials. provisioned is a Record of string to string holding values such as the OAuth client id that a program names as a secret knob and the kernel resolves here. fetch has type typeof fetch, which copies the type of the global function. The comment states the key design point: the host performs a Google sign-in with Chrome's web auth window and the implicit flow, which needs no secret, keeps the refresh token as a credential, and the program receives neither. No client secret exists anywhere in the extension, which a Rust test in backend.rs also enforces by scanning this file.

plainFetch wraps the global fetch in an arrow function. extensionHost is the exported object. Its fetch is firebaseKeyedFetch with the API key and the plain fetch when a config exists, otherwise the plain one, so Firebase token requests carry the web API key and no program has to name it. Its provisioned map holds the Google client id, or is empty.

```mermaid
flowchart LR
A[VITE variables] --> B[knowledgeConfig]
B --> C[extensionHost]
C --> D[provisioned values]
C --> E[keyed fetch]
```

## How the template uses it
Lines: 35-35

The generated secret-ports.ts file imports extensionHost from the folder above generated and reads its provisioned values. The firebaseKeyedFetch function is defined in the shell-chrome package.
