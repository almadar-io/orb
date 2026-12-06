## What this file is for
Lines: 1-30
This file is the identity model, types only except for minting. The header describes branded, prefix-tagged node ids and a workspace-scoped name ledger. Ids are the durable keys of the schema graph, and the ledger is the only map between names and ids. The module is pure apart from minting, which reads the clock and cryptographic randomness. It imports only zod.

Branded is a type that intersects string with an object holding a readonly marker property typed by a string literal K. Eight exported id types, OrbitalId, EntityId, TraitId, EventId, PageId, ServiceId, ThemeId and PaletteEntryId, each use a different K. A brand makes ids of different kinds incompatible at compile time even though all are strings at runtime.

## Prefixes and the one brand assertion
Lines: 30-62
ID_PREFIXES is a constant object ended with as const that maps eight kinds to prefixes such as orb_ and ent_. IdKind is keyof typeof ID_PREFIXES, so the union of kinds comes from the table. IdForKind is an interface mapping each kind to its branded id type. The private function brand is generic and returns the string cast to the id type. The comment says it is the only controlled brand assertion in the module.

## Guards and constructors
Lines: 64-134
IdKindApi is a generic interface with a prefix, a type-predicate method is and a method as. makeIdKind builds that API for a kind. is checks that the value starts with the prefix and is longer than it. as throws an Error with a descriptive message when is fails, and otherwise brands the value. Calling it once per kind creates eight small APIs, and the file then exports sixteen constants, such as isOrbitalId and asOrbitalId, by picking their members.

idPrefix returns the prefix for a kind. idKindOf loops over the table keys and returns the matching kind or null, and the comment says prefixes do not overlap, so order does not matter. Both are the JavaScript mirrors of Rust functions.

```mermaid
flowchart LR
A[ID_PREFIXES] --> B[makeIdKind]
B --> C[is guard]
B --> D[as constructor]
C --> E[idKindOf]
```

## Minting ids
Lines: 136-180
CROCKFORD is the 32-character alphabet, and TIME_LEN and RANDOM_LEN set the lengths of a ULID, which is a 48-bit millisecond timestamp plus 80 random bits. randomBytes reads globalThis through a narrow structural type and uses getRandomValues, throwing an Error when the runtime has none. encodeTime repeatedly takes the value modulo 32, prepending the alphabet character. encodeRandom masks each random byte to five bits. mintUlid joins the two parts, and the comment says it needs only getRandomValues, so it runs on plain-http pages where randomUUID is absent.

mintId is generic over a kind K and returns IdForKind indexed by K, so the return type depends on the argument. The prefix and a fresh ULID are joined and branded.

## The ledger
Lines: 182-252
LedgerKind is a union of seven kinds. LedgerEntry records an id, a kind, a baked name, a current name, a readonly list of renames, an owner of std, io or workspace, and an optional parent trait id, used for events that are minted per trait. IdentityLedger has a schema version literal 1 and a record of entries.

ledgerResolveName scans entries for an exact current name within a kind. ledgerRename is immutable: it returns the same ledger when the id is unknown or the name is unchanged, and otherwise builds a new entry with the rename appended and spreads it into a new ledger. ledgerCurName reads a name with optional chaining and the nullish operator.

## Zod schemas and use in the crate
Lines: 254-315
Each id kind has a zod schema made of z.string().refine with the kind's guard. Passing a type predicate to refine narrows the parsed output to the branded type, so a schema such as TraitIdSchema.optional() yields TraitId or undefined with no cast. The message mentions the prefix, read from the table. LedgerKindSchema, LedgerEntrySchema and IdentityLedgerSchema describe the ledger at load time.

The bus module imports the orbital, trait and event id schemas for its source schema, and the rest of the crate uses the guards, mintId and the ledger helpers. The Rust side has matching functions named in the comments.
