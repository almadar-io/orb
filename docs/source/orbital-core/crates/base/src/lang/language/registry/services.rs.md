## What this file is for
Lines: 1-21
This file is the service-registry part of the language registry module in the base crate of orbital-core. A service in Orbital is an external capability such as a file store or a payment provider, and the installed core package ships a JSON document, services-registry.json, that lists each service, its actions, parameters, credentials and runtimes. This file turns that raw text into typed Rust values that the validator and code generators can query.

It starts with a doc comment, two imports, and services_json, which returns a static string slice. The static lifetime means the text lives for the whole program. The text itself comes from language_data_after_preflight, defined in another module, so this file never reads disk by itself. The use of super with a glob pulls in the shared names of the parent registry module, such as HashMap, HashSet, OnceLock and Deserialize.

## Parameter types and the registry projection
Lines: 22-98
EmbeddedServiceParam, EmbeddedParamItems and EmbeddedParamMember are plain structs that derive Deserialize. A derive is a macro that writes the trait implementation for you. The serde attributes show how JSON maps to fields: default fills a missing field with its default value, and rename lets a Rust field called param_type read the JSON key type, since type is a reserved word in Rust.

ServiceRegistryData is the central struct. It keeps four maps side by side: actions per service, params per action, runtimes per service, and response shapes per action. The comment explains why they are built in one parse: the action gate and the parameter checks must never come from two different registry generations. ResponseShapeField holds a name and a type string, and derives PartialEq and Eq so tests can compare it.

The impl block adds response_shape, which chains get calls with the question mark operator. The question mark on an Option returns None early when a lookup misses, and map turns the stored Vec into a borrowed slice. Returning an Option of a borrowed slice means the caller gets a view with no copy.

```mermaid
classDiagram
ServiceRegistryData --> EmbeddedServiceParam : params
ServiceRegistryData --> ResponseShapeField : response_shapes
EmbeddedServiceParam --> EmbeddedParamItems : items
EmbeddedServiceParam --> EmbeddedParamMember : properties
EmbeddedParamItems --> EmbeddedParamMember : properties
```

## Spelling types the lolo way
Lines: 100-146
The registry is written from TypeScript contracts, so its types look like TypeScript: a list is T[] and a string union is 'a' | 'b'. The language surface, lolo, spells those as [T] and "a" | "b". lolo_spelling does that rewrite. It uses strip_suffix to peel the brackets, filter to reject an empty base, and recurses on the element so nested lists such as number[][] become [[number]]. Recursion here is bounded because each call works on a shorter string.

literal_union_spelling splits on the union separator and maps each arm. Each arm must be wrapped in single quotes and contain no quote or backslash characters, otherwise the arm maps to None. Collecting an iterator of Option values into one Option of a Vec is a standard Rust idiom: a single None makes the whole result None, and the caller then falls back to the original text. It is visible as pub(super), so only the parent module tree can call it.

response_shape_fields walks a JSON map, turning each field into a ResponseShapeField. A field value can be a string or an object with a type key; anything else becomes the type any. The match on the serde_json Value enum shows exhaustive pattern matching with a wildcard arm. The fields are sorted by name so output is stable.

## Parsing the registry once
Lines: 148-199
parse_service_registry_data takes raw text and returns a Result with a serde_json error. Inside, it declares private structs ActionEntry, ServiceEntry and ServicesRegistry. Defining types inside a function keeps them invisible to the rest of the file, which is useful for shapes that only matter to one parser. from_json_str, imported from the crate, does the deserialize.

The loop moves each service out of the map and builds the four projections. The call to filter on the Option response shape drops empty shapes, so an action with an empty shape is treated like one with none. Ownership matters here: a.name is cloned for the first use and then moved into params, which avoids a second clone on the last use.

baked_service_registry caches the result in a function-local static OnceLock. OnceLock runs its initializer exactly once, even across threads, and then hands out shared references. If the installed JSON is corrupt the function panics with expect and a message telling you to reinstall the core package.

```mermaid
flowchart LR
A[services_json] --> B[parse_service_registry_data]
B --> C[ServiceRegistryData]
C --> D[baked_service_registry]
```

## Credentials and the service catalog
Lines: 201-260
EmbeddedServiceCredential and EmbeddedService describe the credential env vars and backend of a service. The name field is marked serde skip, so it is not read from the JSON body; it is filled from the map key afterwards. parse_service_catalog does that: it turns the map into a Vec using struct update syntax, which copies the remaining fields from the parsed service, then sorts by name.

baked_service_catalog is another OnceLock cache. baked_service_credentials builds a HashMap from service name to its credential list on top of the catalog, again cached once.

Other code in the crate reaches this file through the parent registry module. The validator's action gate and parameter checks use baked_service_registry, and the generator that writes the env example and secrets manifest uses baked_service_credentials. The raw text comes from the language data module, which is defined elsewhere.
