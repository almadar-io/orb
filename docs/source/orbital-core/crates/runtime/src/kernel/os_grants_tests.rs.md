## What this file is for
Lines: 1-18
This file tests how the kernel collects operating-system grants from the programs registered on it. A grant says which files, commands, environment variables, standard streams or desktop actions a program may use. The tests are a child module of the kernel; they import the JSON loader, an in-memory entity cache, the grant kinds DesktopKind, FsMode and StdioKind, the json! macro and Path.

schema is a helper that builds an OrbitalSchema from JSON with a given name and osGrants value. kernel builds a RuntimeKernel for the Server environment over an in-memory cache, cast to Arc<dyn EntitySource>, with default config.

## Union of grants
Lines: 19-52
The first test registers a program that declares no grants and checks os_grants reports empty. The second registers two programs with overlapping grants and checks the kernel keeps the union without duplicates: two fs entries, and an exec list of git and ls in order. Then it asks questions through methods such as fs_allows with a Path and an FsMode, stdio_allows and desktop_allows. The grant of read on /data is allowed, write on /tmp is allowed, and a read on /tmp is not, which shows that modes are tracked per glob. Those predicates are defined in orbital_core_base.

```mermaid
flowchart LR
A[program a] --> C[kernel grants]
B[program b] --> C
C --> D[fs_allows]
C --> E[exec_allows]
```

## Per orbital grants and round trip
Lines: 53-87
The third test puts osGrants inside an orbital and checks it reaches the kernel, and a control program without one grants nothing, so the grant must be declared. The last test checks serialisation: serde_json::to_value turns the schema back into JSON and the env grant is present, while a schema with no grants has no osGrants key at all, so the field is skipped when empty. Registration code that merges grants is defined in other files of the kernel.
