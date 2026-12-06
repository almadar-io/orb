## What this file is for
Lines: 1-31

This file builds a map from trait name to the orbital that owns it. The map forms the qualified UI bus keys, written UI colon orbital dot trait dot event, to which trait state machines subscribe. The header says the function is pure and dependency-free so it can be unit-tested without rendering.

The comment explains why it backfills from resolved page bindings and not only from source orbital trait lists. A sibling trait that the compiler pulled into an orbital, for example an embedded calendar, is missing from the source list, so a source-only map would leave its self-subscription unregistered and the trait stuck in a loading state. The pulled sibling lands in the same orbital as the page that references it, so the page's orbital can fill the gap. Source-declared mappings win.

The only import is isRoutePage and the TraitRef type from the core package. ResolvedPageTraits is an interface with an optional page path and a readonly array of trait names. OrbitalsByTraitTraitInput is a private type alias, a union of a string or an object with optional ref and name. The comment says it widens TraitRef so tests and partial schemas need not satisfy required fields the mapper never reads.

## The input schema shape
Lines: 33-44

OrbitalsByTraitInput declares only what the function reads: a readonly array of orbitals, each with a name, optional traits and optional pages, where a page is a string or an object with an optional path. Declaring a minimal structural type, instead of the full OrbitalSchema, lets any compatible value be passed. This is structural typing: a value fits if it has the right shape.

## The mapper
Lines: 46-83

buildOrbitalsByTrait takes the schema, which may be undefined, and a defaulted array of resolved pages, and returns a Record from string to string. It returns an empty map without orbitals.

The first loop goes over each orbital. For each trait reference it works out a trait name. A string reference is split on dots and the last part is used. An object with a string ref is split the same way, but its own name wins when set. An object with only a name uses that. Each name found is mapped to the orbital name. The in operator narrows the union in each branch. The same loop records each page path to its orbital, taking a string page as the path or using isRoutePage to read an object page's path.

The second loop goes over resolved pages, finds the orbital through the page path, and for each trait name not already in the map sets it to that orbital. The check with in is what makes source declarations win.

```mermaid
sequenceDiagram
participant Caller
participant buildOrbitalsByTrait
participant Map
Caller->>buildOrbitalsByTrait: schema and resolved pages
buildOrbitalsByTrait->>Map: source trait names
buildOrbitalsByTrait->>Map: backfill missing names
Map->>Caller: trait to orbital
```

The ui index re-exports the function and the ResolvedPageTraits type, and renderers use the result when registering trait subscriptions.
