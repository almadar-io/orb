## What this file is for
Lines: 1-37

This module collects facts about embedded traits that the render substrate in the UI package reads: which traits embed which, written as at-trait-dot-name strings, which knobs a trait forwards, written as at-config-dot-name strings, and which children read their embedder's call-site payload. The header says that resolving a trait's config is the kernel's job and is never done here.

The imports are type-only except for isCallSiteConfigDeclaration, a type guard from the types index. Three constants define the grammar: the trait binding prefix, a regular expression that matches a config forward made of the config prefix and one identifier, and the call-site payload prefix. The comment says that last constant mirrors a constant in the Rust orbital-core crate, and that a child trait hoisted from JSX gets a config value of that form as a snapshot of the payload of the transition that composes it.

valueContainsPrefixedString is a recursive function over RuntimeValue. It returns false for null and undefined, tests strings with startsWith, uses some over arrays and over Object.values of objects. This shows recursion over a JSON-like tree with narrowing by typeof and Array.isArray.

```mermaid
flowchart LR
A[valueContainsPrefixedString] --> B[CALLSITE_PAYLOAD_PREFIX]
C[collectTraitRefsFromValue] --> D[TRAIT_BINDING_PREFIX]
E[collectConfigKeysFromValue] --> F[CONFIG_BINDING_PREFIX]
```

## Collecting references from values
Lines: 38-108

collectTraitRefsFromValue walks a value and, for each string that starts with the trait prefix, takes the part before the next dot as a trait name and adds it to a Set passed in as an output parameter. collectConfigKeysFromValue does the same for the config prefix and takes the first dotted segment as the key.

traitsEmbeddedByEffects takes a trait and a set of effects. It gathers direct trait references and config keys from the effects, then, for each config key, also scans the trait's own config value for that key, since the effect may render a config knob whose value holds an embed. It removes the trait's own name and returns a ReadonlySet, a read-only view that stops callers from adding to it. traitsEmbeddedByEvent looks at every transition of the trait with the given event key and unions the children of each, because which guarded arm fires is decided at run time.

## Embed adjacency
Lines: 109-176

targetTraitOf unwraps a trait reference: if the entry carries a resolved trait under a private underscore field it uses that, otherwise it treats the entry as an inline trait. collectTraitEmbedAdjacency builds a Map from each trait name in one orbital to the set of traits it embeds, scanning both its config and its state machine, dropping self references and keeping every edge rather than the first referrer. Scoping to one orbital means same-named traits in sibling orbitals never alias. The comment says this mirrors the client's page-binding pull.

collectTraitConfigRefAdjacency is the config-only sibling, scanning only config values, which the comment calls the content channel, used by a wiring lint.

## Config forwards and call-site payload captures
Lines: 177-248

traitDeclaresConfigForward reports whether a trait's config declares a forward that names a knob not belonging to the trait itself. It uses a closure walk that sets a found flag, and a whole-default forward counts even under its own name. The comment says this separates inert shared chrome from embedder-dependent traits.

configReferencesCallsitePayload checks a config value for the call-site prefix. traitReferencesCallsitePayload checks both the config and the state machine of a trait.

```mermaid
stateDiagram-v2
[*] --> Unvisited
Unvisited --> Visiting : traitReachesCapture
Visiting --> Captures : own or child captures
Visiting --> NoCapture : no capture found
```

## Capture children
Lines: 249-319

collectCallsiteCaptureChildren filters the embed adjacency down to children whose subtree needs a re-render under the embedder's payload. It builds a map of traits by name, then defines an inner recursive function traitReachesCapture with a memo Map and a seen Set that guards against a malformed cycle. A trait reaches a capture when it references the payload itself or any child does. The result keeps for each referrer only the children that reach a capture. The comment explains the caller re-renders level by level and that the same capture validation exists in the compiler.

## Config forward tokens
Lines: 320-399

configForwardTokens collects every config forward token in a declared config entry: tokens inside its default found by a walk function, the forwardedFrom field and the nestedForwardedFrom list. The comment says it twins a function in the Rust orbital_config file.

collectForwardedConfigKeys loops over trait references, takes declared call-site entries with the guard isCallSiteConfigDeclaration, and extracts the knob names with the regular expression into a Set. collectOrbitalForwardedConfigKeys adds the knobs forwarded by the orbital's uses entries and takes a Pick type, a subset of OrbitalDefinition. filterConfigToForwardedKeys keeps only forwarded keys using Object.entries, filter and Object.fromEntries, or returns undefined when none remain.

orbitalFileOf builds one orbital's own file: the orbital plus those organism config knobs it forwards, with the version defaulting to 1.0.0. The comment says the Rust composer unions the files when an app is composed back, and that the studio and rabit's per-orbital build use this file shape.

Other crates and packages named in the comments, such as the UI render substrate, the runtime and the wiring lint, call these functions. They are defined elsewhere.
