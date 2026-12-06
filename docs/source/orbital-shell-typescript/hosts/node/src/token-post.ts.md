## What this file is for
Lines: 1-31
This file implements the Node host's POST to a token endpoint, for the kernel's credential store. The header says it mirrors the native host's Rust transport: https only, the origin must be declared in the program's egress, every address the name resolves to must be public, the connection goes to the checked address, a redirect is a failure, and sockets idle out after five seconds. A metadata request is a plain http GET sent as built. No error text carries a header, body or token.

The imports are dns lookup, https and http request functions, isIP and types. NodeTokenPostOptions injects the two kernel rules, egressAllows and isPublicAddress, and optional replacements for the request functions and the resolver. Injection makes the network layer testable with fakes.

## Resolution, refusals and URL parsing
Lines: 32-50
systemResolve calls dns lookup with all true to get every address. TokenPostRefusal extends Error and sets its name, so one class marks every deliberate refusal. urlOf parses an endpoint with the URL class and converts a thrown parse error into a refusal, using a catch clause without a binding.

## Collecting a response
Lines: 51-83
collect reads a response. A status from 300 to 399 drains the response, rejects with a refusal and destroys the request, so redirects are never followed. Otherwise it gathers data chunks into Buffers and settles on end with the status and decoded body, rejecting on a response error with a fixed message that holds no content.

metadataGet sends the bodiless GET to the metadata server over http. It copies headers into a record, adds Connection close, and builds a Promise whose executor starts the request and wires timeout and error handlers. Error messages include only the error code, never request data. NonNullable of an indexed type gets the function type of an optional field.

## createNodeTokenPost
Lines: 84-131
The factory picks injected or default functions and returns an async function that takes the kind, endpoint, headers and body. For a metadata kind it delegates. Otherwise it enforces the rules in order: the url must be https, the origin must pass egressAllows, then it strips brackets from an IPv6 host, uses the literal address or resolves the name, rejects an empty list, and rejects the first address that is not public.

It then pins the first checked address. The request options pass a custom lookup function that always answers with that address, in both the all and single forms, so the socket connects to exactly the address that was checked, with the servername set for TLS when the host is a name. This prevents a second DNS answer from sending the request somewhere else. It sets Content-Length from the byte length, a five second timeout, and ends the request with the payload.

```mermaid
flowchart LR
A[Endpoint] --> B[https check]
B --> C[egress check]
C --> D[Resolve addresses]
D --> E[Public check]
E --> F[Pinned request]
```

## How the crate uses it
Lines: 131-131
KernelProgram builds this post with the engine's egress rule and the kernel's isPublicAddress and passes it to createSecretPorts. The package index re-exports the file. The TokenEndpointPost type is defined in shell-runtime.
