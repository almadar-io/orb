## What this file is for
Lines: 1-15

This is a development-only control that lets a developer view the app as each identity its identity entity declares. The header says it shows only when the page signs in on the Auth emulator, so it never appears and never calls the server in a real deployment or a client-only site. Choosing a persona signs in as that emulated user with a real ID token, so the at-user reference resolves as in production.

The imports bring React hooks, the layout and select components from shell-web core, the useDevPersonas hook from the shell-web auth package, and local helpers: useAuthContext, authEmulatorHost, loadProgram and serverBase.

## The picker
Lines: 17-42

DevPersonaPicker takes an apiBase string and returns a React element or null. It reads the current user from the auth context and calls useDevPersonas with the base to get the personas list and a signInAs function. With no personas it returns null. Hooks must be called in the same order on every render, which is why both hooks come before the early return.

It maps personas to options with a value and a label built with template strings and String conversions, using the nullish coalescing operator for missing names and roles, since the persona fields are loosely typed. It renders a horizontal stack with a caption and a Select whose value is the user id or an empty string. The change handler calls signInAs with the chosen id, marked with void to show the promise is intentionally not awaited.

## The switcher
Lines: 44-52

PersonaSwitcher takes a programPath. State holds an optional apiBase. An effect waits for both the emulator host and the program with Promise.all, and sets the base only when a host exists, computed with serverBase; otherwise it stays undefined. The render returns the picker only if the base is defined, so a deployment with no emulator renders nothing and makes no personas request. The file ends with a default export of the same function.

```mermaid
flowchart LR
A[authEmulatorHost] --> C[PersonaSwitcher]
B[loadProgram] --> C
C --> D[DevPersonaPicker]
D --> E[useDevPersonas]
```

## How the template uses it
Lines: 52-52

App.tsx renders it in a fixed corner of the page. The auth feature index exports it, and the personas endpoint it calls is defined on the server side.
