## What this file is for
Lines: 1-10

This tiny file is the auth context of the generated client. It adapts the shell-web package's auth provider to this app by supplying the app's own connect function.

AuthProvider is a React.FC, the function component type, with props of children typed as React.ReactNode. It returns the BaseAuthProvider with a connect prop set to connectAppAuth, imported from the config folder, and the children inside. So every component beneath gets the context with this app's Firebase configuration.

useAuthContext is a plain re-export of the useAuth hook under an app-local name, assigned with const. Code in the app imports this name and never the package hook directly, so a change of the underlying source touches one file.

```mermaid
flowchart LR
A[connectAppAuth] --> B[AuthProvider]
B --> C[BaseAuthProvider]
C --> D[useAuthContext]
```

## How the template uses it
Lines: 10-10

The index file of the auth feature re-exports both names. App.tsx wraps the tree in AuthProvider, and Login, UserProfile and PersonaSwitcher call useAuthContext. The provider and hook are defined in the shell-web auth package, not here.
