## What this file is for
Lines: 1-77
services.rs defines the external service declarations an orbital may use: REST, socket and MCP services, and the forms in which an orbital refers to them. It is a submodule of the schema types module and shares the parent's serde imports with a glob.

RestAuthConfig describes how a REST service authenticates. It has an auth_type renamed to type, an optional key name, an optional location and an optional secret environment variable name. RestAuthType is an enum with kebab-case names: api-key, bearer, basic and o-auth2 as derived. AuthKeyLocation is Query or Header, lowercased. These small enums show how serde rename_all controls wire spelling without changing the Rust names.

RestServiceDef is a full struct carrying a name, a service_type string that must be rest, an optional description, a base URL, optional headers in an IndexMap, optional auth and an optional timeout in milliseconds. Optional fields use skip_serializing_if so they are omitted when empty.

## Socket and MCP definitions
Lines: 78-153
SocketEvents lists inbound and outbound event names as Vec of String. SocketReconnect has an enabled flag and optional attempts and delay. SocketServiceDef is the whole socket service with a url, events and optional reconnect. McpServiceDef describes an MCP server by an executable path, a capabilities list and optional environment variables.

All three definitions have the same shape: a name, a type string, and an optional description, then fields specific to the kind.

```mermaid
classDiagram
RestServiceDef --> RestAuthConfig : auth
RestAuthConfig --> RestAuthType : auth_type
RestAuthConfig --> AuthKeyLocation : location
SocketServiceDef --> SocketEvents : events
SocketServiceDef --> SocketReconnect : reconnect
```

## The tagged union
Lines: 154-226
ServiceDefinition is an enum with three variants, Rest, Socket and Mcp, tagged internally by a type field. Each variant has a serde rename to the lowercase word. Because the tag is already the type field, each variant holds an Inner struct that omits that field: RestServiceDefInner, SocketServiceDefInner and McpServiceDefInner. That avoids a duplicate type key when serde writes the tag next to the struct's own fields.

The impl gives name, which matches each variant and returns a borrowed str from the inner struct, and service_type, which returns the matching static word. Matching on the enum with one arm per variant means adding a variant forces both methods to be updated.

## References to services
Lines: 227-306
ServiceRefObject is a reference to an imported service with optional overrides: a description for all kinds, a base URL and headers for REST, a url for sockets and a server path for MCP. The doc comment says overrides that do not match the resolved variant are silently ignored, and that each override replaces the field rather than merging.

ServiceRef is an untagged enum with Inline, Object and Reference with a string. The comment says Inline must come first because untagged variants are tried in order, so the most specific shape is tried first. Its methods is_reference, as_reference and as_inline mirror the same helpers on EntityRef and PageRef.

The Orbital struct in the sibling orbital module holds an optional list of ServiceRef values. The inline phase of the compiler, defined elsewhere, resolves references into inline definitions, and the parent module re-exports these types by name.
