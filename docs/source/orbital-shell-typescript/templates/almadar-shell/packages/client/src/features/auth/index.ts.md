## What this file is for
Lines: 1-10

This is the public barrel of the auth feature in the generated client. It gathers the feature's exports into one import path, so the rest of the app writes a single import from the feature folder instead of reaching into its files.

It has three groups, each marked by a comment. The context group re-exports AuthProvider and useAuthContext from AuthContext. The components group re-exports the default exports of Login and UserProfile as named exports, and PersonaSwitcher, which is already a named export. The types group uses export type, which re-exports only type names and is erased at compile time, so no runtime import is created.

The type names AuthContextType, AuthViewer, LoginCredentials and SignUpCredentials come from the types file of the same folder.

```mermaid
flowchart LR
A[AuthContext] --> D[auth index]
B[components] --> D
C[types] --> D
```

## How the template uses it
Lines: 10-10

App.tsx imports AuthProvider, PersonaSwitcher and useAuthContext from this barrel. The definitions are in the sibling files named above.
