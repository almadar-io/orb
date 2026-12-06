## What this file is for
Lines: 1-64
This file defines the page type of an orbital. The header states the architecture: pages are trait-driven, a page must carry traits, and static sections are no longer supported. It imports Zod, the branded id types and schemas from identity.js, TraitConfigSchema from trait.js and SExprSchema from expression.js.

ViewType is a union of string literals (list, detail, create, edit, dashboard, custom) and ViewTypeSchema is the matching z.enum. PageTraitRef is an object type naming a trait by ref, an optional linked entity and an optional config, each id field having an Id twin that comments call dual-carry. Its schema follows. The type-then-schema pairing repeats through the file.

## Page modifiers
Lines: 65-94
PageAccess is public or authenticated; the comment says authenticated mounts the page circuit only for a resolved signed-in viewer. PageIndexing is index or noindex and is a search directive, not access control. PageMeta is a string or a tuple of the literal i18n/t and a key, which a schema expresses with z.union and z.tuple. A tuple is a fixed-length array with typed positions.

resolvePageMeta takes a PageMeta or undefined and a lookup function. It returns undefined for undefined, the string itself for a literal, and the lookup result for the translation tuple. Passing the lookup in as a function argument keeps the file free of any message catalog.

## The page record
Lines: 95-190
OrbitalPage is the page type. It has name and path, a protocol field for pages such as http, stdio or boot where the path is empty, an address expression for those protocols, an optional viewType, the title, description, access and indexing modifiers, sourcePage, translationOf and image, a head the compiler stamps in at build time, a primary entity, traits, isInitial and isNotFound flags, and nav fields icon, label and roles. Comments tie several fields to lolo annotations like @label and @roles.

LocaleAlternate and PageHead are interfaces for the resolved document head, with strict Zod schemas. Strict makes the schema reject unknown keys.

```mermaid
classDiagram
OrbitalPage --> PageTraitRef : traits
OrbitalPage --> PageHead : head
PageHead --> LocaleAlternate : alternates
```

## Schemas and the protocol check
Lines: 191-301
PageModifiers is an interface for the modifiers a pages remap entry sets, with a strict schema. OrbitalPageStrictSchema requires a primary entity, at least one trait and a path starting with a slash, and rejects unknown keys such as sections. OrbitalPageSchema is looser. It is strict about unknown keys but allows an empty path, and a superRefine step enforces the protocol rule. A protocol page must have an empty path, a route page may not have an address, and a route path must be non-empty and start with a slash. superRefine runs after the shape check and adds issues with ctx.addIssue.

OrbitalPageInput and OrbitalPageStrictInput are z.input types. Page and PageSchema are the preferred aliases.

## Protocols
Lines: 302-346
ProtocolSide is a union of client, server, process and start, with a comment saying it mirrors a Rust type. ProtocolAddressField and ProtocolSpec describe one row of the protocol table that orbital-core defines in lang/protocols.rs. ProtocolSpecSchema validates it.

ROUTE_PROTOCOL is the constant route. isRoutePage returns true when a page has no protocol, and protocolName returns the protocol or route. Their parameter type is Pick of the protocol key intersected with object, which lets them accept any object that has an optional protocol. Page, protocol and route logic in the rest of the package imports these helpers, and the barrel file index.ts re-exports them. orbital.ts uses the page types and modifier schemas in its reference forms.

```mermaid
flowchart LR
A[Page] --> B[isRoutePage]
A --> C[protocolName]
C --> D[ROUTE_PROTOCOL]
```
