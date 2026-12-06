## What this file is for
Lines: 1-8
This file answers a client's question: which page do I show, and what mounts for it (EXEC-ENDPOINT-3). It defines the PageCircuit answer and the kernel methods that compute it from the registered program. It is part of the kernel module of the runtime crate and borrows its names with super::*, plus MountSeed, EffectSite, TraitOwners, PageAccess, serde derives and ordered collections.

## The answer types
Lines: 9-75
PageCircuit is a public struct that derives Debug, Clone, PartialEq, Serialize and Deserialize. The attribute serde(rename_all = camelCase) makes the JSON field names camel case, and default plus skip_serializing_if on label leaves the key out when it is None. The cfg_attr line adds a TypeScript export derive only in tests with the ts-export feature, which shows conditional derives. Its fields give the route, the resolved page, a not_found flag, the mounts, the embedded traits, the owning orbital and linked entity of each trait in BTreeMaps, the bound traits, the entities the page needs, the ancestors, and an access verdict.

PageAccessVerdict is an enum tagged in JSON by verdict. Admitted may carry a viewer, Denied carries a sign-in address and a return path, and Pending is for a browser kernel that holds no identity yet, so only the server can answer (EXEC-IDENTITY-4). PageAncestor is a path, a page name and a label. RoutePage is a private working struct.

```mermaid
classDiagram
PageCircuit --> PageAccessVerdict : access
PageCircuit --> PageAncestor : ancestors
PageCircuit --> MountSeed : mounts
```

## Route pages and embedded traits
Lines: 76-137
route_pages collects every inline page that is a route into RoutePage values, with each_inline_page taking a closure that pushes into a captured vector. The iterator chain flatten, filter_map, map(str::to_string) gets trait names out of optional lists; passing a path to a function as an argument, here str::to_string, is a common closure shortcut.

trait_refs_from walks the @trait.X references transitively from some roots, in first-met order. It uses a growing vector with an index instead of recursion, and two HashSets: seen to avoid revisiting and named to avoid duplicate output. route_mount_payload finds the best matching pattern for a route and builds the route parameters, returning Value::Null when there are none, with a chain of filter, and_then and map_or.

## Resolving a page
Lines: 138-222
page_circuit takes an optional page name and an optional route and returns Result<PageCircuit, String>. A match on the tuple (page, route) picks the page by name, else by best path match with the not-found page as the fallback, else the initial page or the first route page. The fallback closure sets a captured flag, so a mutable local is changed from inside or_else.

If nothing resolves, it returns an empty circuit. Otherwise it builds the embedded traits, the bound traits, and the owner of each. Collecting an iterator of Results into a Result<BTreeMap, String> stops at the first error, a standard collect trick. It then computes the entities, the access verdict, and the mounts, which are empty when access is denied, so a denied page mounts nothing.

## Access, ancestors and entities
Lines: 223-277
page_access reads the session identity. A page that is not marked as authenticated, or a viewer who is signed in, is Admitted. A client kernel with no identity answers Pending, and a server answers Denied with a sign-in address read from the schema's site declaration through find_map and the question mark operator on Option.

route_ancestors lists the declared pages that match a strict prefix of the route. fetched_entities_of collects the entities a trait fetches by name by walking effect uses with collect_effect_uses. entities_of takes each bound trait's linked entity plus fetched entities, then follows relation fields transitively using a stack and a BTreeSet, so a cycle ends where it closes, and returns the sorted set. The mounted-tree code and the rest of the kernel call page_circuit, trait_refs_from and entities_of.
