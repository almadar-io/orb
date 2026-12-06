## What this file is for
Lines: 1-33
This file declares the endpoint protocol table: which protocols a page can be written with, what address each takes, whether a viewer exists, what grant it needs and which side serves it. The header cites the rule EXEC-ENDPOINT-1 and says tsup writes the table to a language JSON file that orb reads to lower, validate and mount protocol pages. A protocol's behavior is written in std lolo, and a row here only declares it.

The schemas are zod values. ProtocolSideSchema is an enum of client, server, process and start, and ProtocolGrantSchema is an enum of net-listen and stdio. ProtocolAddressFieldSchema is a strictObject, which rejects unknown keys, with a non-empty name and type and a required boolean. ProtocolSpecSchema combines them, with address and grant both nullable.

The four exported types come from z.infer on each schema. Deriving a type from the schema means the validator and the compile-time type cannot disagree.

```mermaid
classDiagram
ProtocolSpec --> ProtocolAddressField : address
ProtocolSpec --> ProtocolSide : side
ProtocolSpec --> ProtocolGrant : grant
```

## The table
Lines: 34-49
HTTP_ADDRESS lists five address fields: host and port are required, and path, origin and originFromEnv are optional. The comments explain that origin is the public URL browsers reach the server at, and originFromEnv names the environment variable holding that URL at compile time, as EXEC-ENDPOINT-5 describes.

PROTOCOLS is a readonly array of four specs. Route runs on the client with a viewer and no address. Http runs on the server, needs the net-listen grant and takes the HTTP address. Stdio runs in a process and needs the stdio grant. Boot starts the program and needs nothing.

```mermaid
flowchart LR
A[PROTOCOLS] --> B[route]
A --> C[http]
A --> D[stdio]
A --> E[boot]
```

## How the crate uses it
Lines: 49-49
A compiled client program carries the table in its metadata, per the header. The code that writes the JSON file and the Rust code that reads it are defined elsewhere.
