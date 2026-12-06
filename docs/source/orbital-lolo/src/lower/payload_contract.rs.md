## What this file is for
Lines: 1-37
This module is the first rung of the payload invariant in the orbital-lolo lowering stage. An event's declared payload type is its access path, so a persist effect whose success event declares a field the saved row does not have would read undefined at runtime. The pass reports that mistake while the author is still editing the file.

The scope is deliberately small. It only judges a call site whose entity is a literal naming an entity declared in the same file. It stays silent for rebindable traits, config-bound entity names, the older three-element persist form and fetch. The contract itself, meaning what an operator emits, is not repeated here. It lives in orbital-core as the emit_contract module, because orbital-lolo and orbital-compiler are sibling crates and a shared fact belongs upstream. The imports at the top bring in success_payload, undeclared_reads, CallVariant and ProducedPayload from there, plus schema types and the crate's own TypeExpr and LowerError.

```mermaid
flowchart LR
A[check_trait_payload_contracts] --> B[declared_payloads]
A --> C[check_effect]
C --> D[emit_success_event]
C --> E[emit_contract]
```

## Walking a trait
Lines: 38-103
check_trait_payload_contracts takes a trait reference and a map of entity names to field lists, and returns Result of unit or LowerError. A let-else pattern returns early for anything that is not an Inline trait definition. It builds the declared payloads, returns Ok if there are none, and then loops over every transition and every effect, returning the first error found. Using Option and Result with early returns keeps each check flat instead of nested.

is_unresolved_sentinel decides whether a field type is still a placeholder: at-entity, its array form, or a type parameter starting with a dollar sign. The comment explains why skipping these is correctness, not speed: a bare generic event type would otherwise flag every generic atom as broken.

declared_payloads turns the trait's emits block into a BTreeMap from event name to field names. It chains iterator adapters: filter_map to skip events with no payload schema, filter to drop sentinel fields, map to take names, and collect into a map. The returned map holds string slices borrowed from the trait definition, so its lifetime is tied to that borrow without any annotation, thanks to lifetime elision.

## Judging one effect
Lines: 105-161
check_effect inspects a single S-expression. It uses let-else and the question mark operator on Option to bail out quietly unless the effect is an array whose first item is the string persist, with an action keyword in second position. It asks success_payload what that action produces and continues only for an EntityRow. It then reads the entity name, looks it up in the file's own entity table, finds the success event name, and fetches that event's declared fields.

undeclared_reads compares the declared fields against the row's field names. If anything is missing, the first one becomes a LowerError PayloadNotProduced with the event, field, operator text and entity name. Returning Option of LowerError instead of Result lets the caller treat none as pass.

emit_success_event scans the arguments from the back with rev and find_map, looking for an options object with an emit object and a success string. The trailing map calls into_inner, which unwraps a located wrapper string.

```mermaid
stateDiagram-v2
[*] --> Persist
Persist --> EntityRow : success_payload
EntityRow --> Compared : undeclared_reads
Compared --> PayloadNotProduced : field missing
Compared --> [*] : all present
```

## How the crate uses it
Lines: 161-161
The function check_trait_payload_contracts is crate-visible and is called from the trait lowering code elsewhere in orbital-lolo, with the same entity table the rest of lowering uses. The compiler's L2 pass reports a superset of these errors.
