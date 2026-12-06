## What this file is for
Lines: 1-106
This file defines how an orbital schema describes external services, such as REST APIs, WebSockets and MCP servers, that an orbital reaches through the call_service effect. It imports Zod and the RuntimeValue type from json.ts.

SERVICE_TYPES is an array of three strings written as const, ServiceType is derived from it with typeof and an index type, and ServiceTypeSchema is z.enum of the array. One list thus gives a runtime array, a compile-time union and a schema.

RestServiceDef is an object type with a literal type field of rest, a base URL, optional default headers, optional auth and a timeout. RestAuthConfig lists four auth types and where an API key goes, and names an environment variable that holds the secret, so the schema never stores the secret. Each type has a Zod schema right after it. The REST schema validates the base URL with z.url-style checking, and the timeout must be positive.

## Socket and MCP services
Lines: 107-250
SocketServiceDef carries a URL, a SocketEvents record of inbound and outbound event names, and an optional reconnect block with enabled, maxAttempts and delayMs. McpServiceDef carries a serverPath, a capabilities list that must contain at least one entry, and optional environment variables.

ServiceDefinition is a union of the three types. Each has a different literal in its type field, so ServiceDefinitionSchema is z.discriminatedUnion on type. A discriminated union reads the type field first and then validates only against the matching schema, which gives sharper errors than a plain union.

```mermaid
classDiagram
ServiceDefinition <|-- RestServiceDef
ServiceDefinition <|-- SocketServiceDef
ServiceDefinition <|-- McpServiceDef
RestServiceDef --> RestAuthConfig : auth
```

## Service references
Lines: 251-378
ServiceRef is a union of an inline definition, a ServiceRefObject and a string. ServiceRefObject has a ref and optional overrides of description, base URL, headers, URL and server path. The comment says it mirrors a Rust type in orbital-core. isServiceReference narrows to string and isServiceReferenceObject checks for a ref key and no type key, which tells the object form from an inline definition. ServiceRefStringSchema is a regex for Alias.services.ServiceName. ServiceRefSchema is a z.union of the three forms, and parseServiceRef returns an alias and service name or null.

## Lookup helpers
Lines: 379-467
isRestService, isSocketService and isMcpService are type guards comparing the type field. The doc comment on isMcpService expands MCP differently from the definition above, so treat that comment loosely. getServiceNames maps to names. findService and hasService compare names ignoring case with toLowerCase, using find and some on arrays.

## Params and credentials
Lines: 468-525
ServiceParamsValue is a recursive union of primitives, Date, null, undefined, ServiceParams and a readonly array of itself. ServiceParams is an index-signature object type, so it is a map from string keys to such values. The comment says it mirrors EventPayloadValue, so a value for emit also satisfies call-service without a cast.

CredentialIdentity holds a name and an optional principal. credentialStorageKey validates both are strings and returns the JSON text of a two-item array of principal or null, and the name. resolveCredentialStatusIdentity takes a RuntimeValue selection and a principal. For an object it requires exactly the keys credential and scope, checked with Reflect.ownKeys, where scope must be app or user. An app scope returns a name with no principal, and a user scope requires a signed-in principal and throws otherwise. A bare string selection needs a principal too. credentialStatusConnected returns true when a value exists and is either tied to a principal or non-empty. Throwing Error with a specific message is how this file reports a bad selection.

The barrel file index.ts re-exports these. orbital.ts and schema.ts use ServiceRef and ServiceDefinition and their schemas.

```mermaid
flowchart LR
A[ServiceRef] --> B[ServiceDefinition]
A --> C[ServiceRefObject]
A --> D[string]
```
