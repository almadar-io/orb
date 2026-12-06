## What this file is for
Lines: 1-15
This file holds the endpoint protocol table. A protocol is a way a program talks to the outside, such as a browser route, an http server, standard input and output, or a boot step. The header says each row names a protocol, the record type of its address, whether a viewer exists, the grant it needs and the side that serves it. The behavior of a protocol is std lolo code; a row only declares it. The table comes from the core package as orbLanguage protocols, and a compiled client program can carry it for a kernel with no installed core.

The imports show that the file depends on language_data for the installed data and on the crate sync OnceLock for caching.

## Row types
Lines: 17-50
ProtocolSide is an enum with four variants, Client, Server, Process and Start. GrantKind has two variants, NetListen and Stdio. Both derive Copy, so they can be passed by value without moving, and both derive Serialize and Deserialize with rename_all, which maps variant names to lowercase or kebab-case JSON text.

AddressField is a struct with a name, a type string and a required flag. The field ty is renamed to type in JSON because type is a reserved word. ProtocolSpec has a name, an optional list of address fields, a viewer flag, an optional grant and a side. Option here means a protocol may have no address or no grant. deny_unknown_fields turns a misspelled key into a parse error instead of silently ignoring it.

```mermaid
classDiagram
ProtocolSpec --> AddressField : address
ProtocolSpec --> GrantKind : grant
ProtocolSpec --> ProtocolSide : side
```

## Parsing the table
Lines: 52-71
ROUTE is the constant name of the browser route row. parse takes text and returns a Vec of ProtocolSpec or a String error. It deserializes, then enforces three rules: the table is not empty, no name appears twice, and a route row exists. The duplicate check slices the earlier rows with a range, rows up to i, and compares names. Using enumerate and a slice avoids a separate set.

Returning Result with a String error is simple for a loader whose caller wraps the string into a larger error type.

## Table lookup and the program table
Lines: 73-130
TABLE and PROGRAM_TABLE are static OnceLock values. table first returns the installed table if already cached. Otherwise it calls language_data and parses the protocols text, mapping a parse failure to LanguageDataError Invalid. If the core package is not installed but a program table was registered, it uses that one. The match arm has a guard, if PROGRAM_TABLE get is some, and the last arm passes any other error up. The function returns a borrowed slice with a static lifetime, so callers never clone the rows.

table_after_preflight panics instead of returning an error, for callers that cannot return a Result. install_program_protocols stores the table carried by a compiled program, accepts the same table again, and refuses a different one. protocol and protocol_after_preflight find a row by name with iter find.

```mermaid
flowchart LR
A[language_data] --> B[parse]
B --> C[TABLE]
D[program table] --> E[PROGRAM_TABLE]
C --> F[table]
E --> F
```

## Tests and use in the crate
Lines: 132-315
The test module builds the four rows route, http, stdio and boot with the serde_json json macro and a helper row. Tests check that the installed table matches those rows, that http takes a host, port and optional path address, that route is the only viewer and only client side, and that stdio and boot take no address. A round trip test serializes the rows and compares to the source JSON. The edge test feeds malformed tables, empty, duplicated, no route, bad side, bad grant and an extra key, and checks each error message. The last test shows that installing the same program table twice works and a different one is refused.

Other modules of the crate ask this file which protocols exist and what each needs. The validator, the host that opens servers and the compiler that embeds the table in client programs are defined elsewhere.
