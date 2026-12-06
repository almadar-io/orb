## What this file is for
Lines: 1-19
This file has the route matching helpers used by the compiler navigate checks and by the derivation of expects. A route pattern is a path like /notes/:id, where a segment starting with a colon is a parameter. The first function, path_matches_pattern, splits both strings on the slash, drops empty segments, and demands equal segment counts. It then zips the two lists of segments and uses all to require that each pattern segment is a parameter or equal to the path segment. Collecting into Vec of borrowed string slices means no text is copied.

## Specificity and the best match
Lines: 21-47
compare_path_specificity returns a core cmp Ordering. At the first segment where one side is a parameter and the other a literal, the literal wins, so it compares as Less. If all segments agree in kind the result is Equal. The file uses core paths instead of std paths so it also works on hosts with no standard library, and a cfg attribute pulls in the std prelude for those builds.

best_path_match takes a path and any iterable of pattern strings, using the generic bound impl IntoIterator with Item being a borrowed str with lifetime a. The returned string slice has the same lifetime a, tying the answer to the declared patterns. The loop keeps the best so far; map_or with true accepts the first match and replaces it only when a later pattern is strictly more specific, so ties keep the first declared.

```mermaid
flowchart LR
A[path_matches_pattern] --> B[best_path_match]
C[compare_path_specificity] --> B
B --> D[ancestor_matches]
```

## Ancestors and parameters
Lines: 49-81
ancestor_matches builds the navigation stack seed for a cold load. It strips a query or fragment by splitting on question mark or hash with an array of characters, then for each strict prefix of the segments calls best_path_match and pairs the prefix with the pattern it matched. The range 1 to the segment count excludes the full path and the root. filter_map keeps only prefixes that match a declared page. The patterns come in as a slice of borrowed strings and are copied with copied, which is cheap for references.

route_params returns the values a path gives to a pattern as an Option of ValueMap, where ValueMap and Value are defined in the value module. It compares segment counts, then for each pair uses strip_prefix on the colon. The match has three arms: a parameter inserts its name and value, a literal that equals the actual segment does nothing, and anything else returns None.

## Static prefix and tests
Lines: 83-141
extract_static_path_prefix looks at an SExpression, the tree form of lolo expressions defined in the schema module. A let else returns None unless it is an Array. It then matches a tuple of the first two elements, with a guard that the operator is str/concat, and returns the first string. This is how a navigate target such as a concat with an entity id gives the fixed prefix.

The tests check that a literal beats a parameter, that declaration order only matters on ties, that ancestors are the declared pages matching each strict prefix, and that a root or single segment path has no ancestors.

The compiler navigate validation and the runtime navigation stack use these functions; both are defined elsewhere in the crate and in the hosts.
