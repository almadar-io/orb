## What this file is for
Lines: 1-24

This file defines the overlay types: shapes of extra instructions that sit on top of a factory call plan and that a translator threads into factory parameters. It has two type-only imports: TraitEventListener from the trait types and FactoryParamValue from the factory types. There is no runtime code at all, only interfaces and type aliases.

PresentationOverlay holds cross-cutting presentation knobs that do not live per orbital. Its optional navAdditions field is a readonly array of PresentationNavItem values, and the comment says the translator looks for a trait signature whose overridable config keys include navItems and writes into that trait's override config. Its optional themeRef is a theme override. PresentationNavItem has a label, a path and an optional icon.

## Trait overlay
Lines: 25-42

TraitOverlay is a type alias for a readonly record from trait name to TraitOverlayEntry. The comment says the entries are authored by an LLM and keyed by the trait names of the signature, and that each entry's config keys are validated against the signature's overridable config keys. TraitOverlayEntry has optional config, linkedEntity, events, name, emitsScope, which is either internal or external, and listens, a readonly array of listeners. TraitOverlayListener is just an alias of TraitEventListener.

A readonly record type says that code may read the keys but may not assign to them through that type.

```mermaid
classDiagram
class TraitOverlay
class TraitOverlayEntry
TraitOverlay --> TraitOverlayEntry : one per trait
TraitOverlayEntry --> TraitEventListener : listens
```

## Rule overlay
Lines: 43-76

RuleOverlay has a readonly array of rules and an optional ownership list. The comment says the translator threads an ownership entry into the matched trait's ownerField config, when that trait advertises the key. RuleOverlayEntry has an id, a free-form capability string matched against the trait signatures' capabilities by exact set membership, a description, an appliesTo list of entity names where an empty list means cross-cutting, an optional role and optional extra config knobs. OwnershipOverlayEntry pairs an entity name with the owner field.

The factory index re-exports these types, and the mutate file uses RuleOverlay and RuleOverlayEntry for its set-rule and remove-rule edits. The translator that reads the overlays is defined elsewhere.
