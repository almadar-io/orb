## What this file is for
Lines: 1-31

PageAccessHost enforces a page's declared access at the page boundary. The header describes the rules. An authenticated page mounts its whole trait circuit only once the host's auth provider has resolved an authenticated viewer, and the subtree is keyed by that viewer so a different user never inherits a previous circuit. Any other authority sends the viewer to the app's declared signIn route. A public page mounts at once. A page with no access declared mounts once the stored sign-in has settled.

PageAccessHostProps names every input: access of type PageAccess, authority of type ViewerAuthority, viewerId, signIn, the concrete path, an onDenied callback taking the sign-in route and a return path, and children. PageAccess and ViewerAuthority are types imported from the core package.

## The component logic
Lines: 33-53

The function computes gated, true when access is the string authenticated, and denied, true when gated and the authority is neither pending nor authenticated. These are plain derived booleans, recomputed each render.

A useEffect calls onDenied with signIn and path when denied is true and signIn is defined. The effect lists denied, signIn, path and onDenied as dependencies. Navigating is a side effect, so it belongs in an effect and not in the render body.

The return statements run in order. Public renders the children directly in a fragment. If not gated, it renders nothing while the authority is pending, else the children. For a gated page, a non-authenticated authority renders null. Otherwise the children sit in a React.Fragment with key set to viewerId. A changed key makes React unmount and remount the subtree, which is how one user never inherits another's circuit.

```mermaid
flowchart LR
A[access] --> B{public}
B -->|yes| C[children]
B -->|no| D{authenticated}
D -->|yes| E[keyed children]
D -->|no| F[null or sign in]
```

## How the crate uses it
Lines: 55-55

The file ends by setting displayName. The page renderers on both execution paths wrap each page's body in this component. The auth provider that resolves the authority and the navigation behind onDenied are defined in other files.
