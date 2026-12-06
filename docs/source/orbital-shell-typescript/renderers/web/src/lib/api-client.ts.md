## What this file is for
Lines: 1-14
This file is a small HTTP client for backend API calls. The header says all requests go through the backend server and not directly to Firestore. It imports only the FieldValue type from core. API_BASE_URL is read from process.env.VITE_API_URL when process is defined, and otherwise is /api. The typeof process check prevents a ReferenceError in a browser where that global does not exist.

## The error class
Lines: 16-28
ApiError extends the built-in Error. Its constructor uses parameter properties: the public keyword before a constructor parameter declares a field and assigns it in one step, so status and statusText become fields. It calls super with the message or a default made of the status and status text, and sets name to ApiError so error logs and checks can tell it apart.

## Handling responses
Lines: 30-52
handleResponse is generic over T. If the response is not ok, it tries to read JSON and take the message or error field, ignoring a parse failure with an empty catch, then throws an ApiError. Otherwise it reads the body as text. An empty body, such as a 204 No Content, returns undefined cast to T. Otherwise it parses with JSON.parse and casts the result to T. The casts are promises to the compiler and are not checked at runtime.

## Headers
Lines: 54-71
getHeaders builds a HeadersInit object with a JSON content type. If localStorage exists and holds an authToken, it adds a Bearer authorization header. Reading the token on every call means a login takes effect at once. HeadersInit is a union type, and the code indexes it as an object, which works for a plain object literal.

## The client object
Lines: 73-136
apiClient is a constant object with five async methods: get, post, put, patch and delete. Each builds the URL from the base and the endpoint, calls fetch with the method and headers, and passes the response to handleResponse. post, put and patch take optional data typed as a record of FieldValue and send it as JSON, or no body if absent. delete has a default type parameter of void. The file also exports the object as default.

```mermaid
sequenceDiagram
Caller->>apiClient: post endpoint data
apiClient->>fetch: URL, headers, body
fetch->>handleResponse: Response
handleResponse->>Caller: data or ApiError
```

Other renderer code imports apiClient or ApiError; those callers are defined elsewhere.
