## What this file is for
Lines: 1-62

UserContext provides the current user to the React tree so that @user bindings in S-expressions can drive role-based UI and permissions. The header shows a provider taking an id, role and permissions, and components reading helpers such as hasRole and hasPermission from a hook.

The imports are React hooks, and from the core package ANONYMOUS_USER, the FieldValue type, and the canonical UserContext type renamed to Viewer. UserData is a type alias for Viewer. The comment says declaring the shape locally let it drift from the type that both execution paths resolve against, so the alias points at the single canonical type.

UserContextValue is an interface with the user or null, isLoggedIn, and five functions: hasRole, hasPermission, hasAnyRole, hasAllPermissions and getUserField, which takes a dotted path and returns a FieldValue or undefined. The context is created with a default of null.

## The provider and its checks
Lines: 64-143

UserProviderProps has an optional user, defaulting to null, and children. UserProvider builds each helper with useCallback keyed on the user, so identities only change when the user does.

hasRole returns true for the string anonymous when there is no user, otherwise compares user.role. hasPermission uses optional chaining on the permissions array and the nullish operator to default to false. hasAnyRole checks the role against a list, with anonymous again standing for no user. hasAllPermissions uses Array.every and returns false if there is no user or no permissions.

getUserField starts from the user or ANONYMOUS_USER, splits the path on dots, and destructures the first segment from the rest with array rest syntax. It then walks the remaining segments in a loop, stopping with undefined when the current value is null, not an object, an array or a Date. This narrowing keeps each step a plain record before indexing it.

```mermaid
flowchart LR
A[user] --> B[hasRole]
A --> C[hasPermission]
A --> D[getUserField]
A --> E[contextValue]
```

## Context value and hooks
Lines: 145-201

A useMemo builds the context value, with isLoggedIn set to user not equal to null, and the Provider renders it. useUser reads the context and, unlike many hooks in this folder, does not throw when the provider is missing. It returns defaults: no user, not logged in, and helpers that treat the viewer as anonymous. The comment calls this resilience.

## Utility hooks and use in the crate
Lines: 203-238

useHasRole and useHasPermission are one-line wrappers that call useUser. useUserForEvaluation returns the user only when logged in, in the shape the evaluation context expects for the user binding. The file exports UserContext and ANONYMOUS_USER.

OrbitalProvider re-exports UserProvider and useUser. The canonical user type and ANONYMOUS_USER are defined in the core package.

```mermaid
sequenceDiagram
participant Component
participant useUser
participant UserContext
Component->>useUser: call
useUser->>UserContext: read value
UserContext->>Component: helpers or defaults
```
