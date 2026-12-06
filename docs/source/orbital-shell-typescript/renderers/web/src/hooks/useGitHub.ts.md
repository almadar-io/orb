## What this file is for
Lines: 1-51
This file holds the GitHub integration hooks of the web renderer. Each hook wraps a call to a backend API using TanStack Query, a library that caches asynchronous results under keys and tracks loading and error state. They cover connection status, starting OAuth, disconnecting, and listing repositories, one repository and its branches.

Two exported interfaces describe the data: GitHubStatus with a connected flag and optional account fields, and GitHubRepo with its id, names, privacy flag, description which may be null, default branch and URL. API_BASE is a constant read from process.env.VITE_API_URL when process exists, else a localhost address on port 3000. The typeof check guards against process being undefined in a browser.

getUserId reads a userId from localStorage and falls back to the string anonymous. A TODO comment says it should come from an auth context.

## The fetch helper
Lines: 53-74
fetchWithAuth is a generic async function with a type parameter T. It builds the URL from API_BASE and the endpoint, spreads the caller's options, and sets headers for JSON content and an x-user-id header. Caller headers are spread last, so they override the defaults.

If the response is not ok, it tries to parse the body as JSON, with a catch that falls back to an object holding the status text, and throws an Error with the error or message field or a generic text. Otherwise it returns response.json(). The generic T is only a promise to the compiler; the parsed data is not checked.

```mermaid
sequenceDiagram
Hook->>fetchWithAuth: endpoint
fetchWithAuth->>API: request with x-user-id
API->>fetchWithAuth: response
fetchWithAuth->>Hook: data or Error
```

## Status, connect and disconnect
Lines: 76-116
useGitHubStatus calls useQuery with the key github and status, fetches the status endpoint, keeps results fresh for one minute and sets retry to false, so a failure shows at once.

useConnectGitHub returns a connectGitHub function made stable with useCallback. It encodes the user id and the current page URL as JSON in base64 with btoa and sets window.location.href to the authorize endpoint with that state in the query. This navigates away to start the OAuth flow.

useDisconnectGitHub uses useMutation to post to the disconnect endpoint. On success it invalidates the status query so it refetches, and removes the cached repos queries.

## Repository queries
Lines: 118-152
useGitHubRepos takes page and perPage with defaults and puts them in both the query key and the URL, so each page is cached separately. It has a stale time of five minutes. A comment on enabled says only fetch if connected, but the value is simply true.

useGitHubRepo and useGitHubBranches take an owner, a repo and an enabled flag. They run only when enabled and both names are non-empty, using the double negation to turn strings into booleans. The repo detail is stale after five minutes and branches after one.

Which components call these hooks is defined elsewhere; they only depend on this file for the data types and queries.
