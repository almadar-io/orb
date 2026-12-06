## What this file is for
Lines: 1-51
This module builds the per-unit sandbox manifest described in the sandbox contract document. A manifest lists the grants a deployment unit's orbitals hold, the network egress the unit may reach, and the credentials its orbitals may ask a gate to inject. It also produces the exact bytes that an Ed25519 signature covers. It sits in the contract part of the base crate of orbital-core.

The imports pull in codec helpers for signing and hex, OsGrants, schema types, a secrets helper, base64 and serde_json under the alias Json. The constants SUPPORTED_VERSION and SIGNATURE_ALG name the manifest version and the algorithm.

ManifestBuildError is an enum deriving thiserror::Error. Each variant carries an error attribute with a message template, so the derive writes the Display implementation. The variants name the ways a build fails: unknown unit, unknown orbital, bad artifact hash, unresolved trait, computed credential, and a serialize failure. Variants with named fields and tuple variants both appear. Manifest is a plain struct with public fields, using BTreeMap so iteration order is sorted and deterministic.

```mermaid
flowchart LR
A[Manifest] --> B[OsGrants]
A --> C[ManifestBuildError]
D[DEFAULT_UNIT] --> A
```

## Canonical JSON and grants
Lines: 52-104
canonical_json turns a serde_json value into text with every object's keys sorted by byte order and no whitespace. A signature must cover the same bytes on every machine, so key order cannot be left to chance. It matches on the Json enum: objects are collected into a vector of reference pairs, sorted with sort_by and formatted recursively, arrays are mapped recursively, and anything else prints with to_string. The vector holds references into the original map, so nothing is copied except the formatted strings.

grants_json converts one OsGrants into JSON. It builds BTreeMaps of BTreeSets keyed by glob or target, using the entry API with or_default and extend, so repeated entries merge and the output is sorted. It adds a kv key only when kv grants exist.

## Building a manifest
Lines: 106-203
to_unsigned_json produces the manifest as JSON without a signature using the json macro. Manifest::build takes the schema, a unit name and the lowercase hex digest of the artifact. It first checks that the digest is 64 lowercase hex characters, using an all over bytes and a range contains check, and returns BadArtifactHash otherwise. It then finds the unit's orbitals, loops over them, asks the schema for each orbital's grants, folds them into a union, scans each orbital for ticks and credentials, and collects egress into a sorted set. The result is wrapped in Ok.

unit_names returns the deployment keys, or the one unit main when the program has no deployment. unit_members has a lifetime parameter on its return so the returned orbital references live as long as the schema. It builds a closure named unknown for the error, uses ok_or_else to turn an Option into a Result, and collects an iterator of Results into one Result of a Vec. A program without deployment is the one unit main holding every orbital.

```mermaid
sequenceDiagram
participant Caller
participant build
participant unit_members
participant scan_orbital
Caller->>build: schema, unit, hash
build->>unit_members: find orbitals
build->>scan_orbital: each orbital
scan_orbital->>build: ticks and credentials
build->>Caller: Manifest
```

## Scanning orbitals and signing
Lines: 205-267
OrbitalScan is a private struct with two fields. scan_orbital walks an orbital's traits. A let-else pattern rejects any trait that is not the Inline variant, giving UnresolvedTrait. It records whether a trait declares ticks, serializes the trait to JSON with map_err turning the serde error into the local error type, and asks declared_credentials_in, defined in the secrets module, for the named and computed credential slots. A computed slot is an error because nothing is guessed.

parse_seed turns 64 hex characters into a byte array of 32, using try_into to convert a Vec into a fixed-size array. sha256_hex returns lowercase hex. sign_manifest refuses a value that is not an object or that already holds a signature, signs the canonical bytes with ed25519_sign, and inserts a signature object with the algorithm, key id and base64 signature.

## Tests and how the crate uses it
Lines: 269-406
The tests sign a manifest and check that it verifies under the seed's public key and fails when the egress is changed or when another key is used. They check that signing refuses bad input, that the canonical form sorts keys, that a program without deployment is the unit main, and that bad hashes or units are refused. Helper functions build a small schema in JSON and call Manifest::build, so the tests read the credentials map. They cover os/send segments, hmac operators, and show that an http auth slot is not a credential source.

The rest of the crate and the tools that deploy a unit call build, to_unsigned_json and sign_manifest; the code that verifies a manifest at the run zone is defined elsewhere.
