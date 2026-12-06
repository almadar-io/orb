## What this file is for
Lines: 1-8
This small file holds one function for lazy pages. The header says that under uses lazy the behavior behind a page lives in its own .orb file, at the page's orbRef relative to the importing .orb, and is loaded when the page is opened. It imports the LazyPage and OrbitalSchema types from core and the LoadResult and SchemaLoader types from the schema-loader file.

## loadLazyPage
Lines: 10-25
loadLazyPage is async and takes a loader, a page and an optional importer path. It asks the loader to load the page's orbRef from the importer. If the result is not a success it returns that failure unchanged; since the result type is a discriminated union, returning it keeps the error. Otherwise it checks with some that the schema holds an orbital named as the page expects, and returns a failure listing the orbitals found when it does not. On success it returns the whole schema.

The checks keep a lazy page from opening a file that holds the wrong behavior, with an error that names the page path, the expected orbital and the source path.

```mermaid
sequenceDiagram
Caller->>loadLazyPage: page
loadLazyPage->>SchemaLoader: load orbRef
SchemaLoader->>loadLazyPage: schema
loadLazyPage->>Caller: success or failure
```

## How the crate uses it
Lines: 25-25
The package index re-exports it. Any SchemaLoader, such as the fetch loader or the asked loader beside it, can be passed in. The code that opens a lazy page is defined elsewhere.
