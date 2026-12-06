## What this file is for
Lines: 1-95
This file defines OrbitalSchema, the top-level application definition. The header gives the formula: an application is a composition of orbitals. The file sits in the types folder of the TypeScript shell's core package, above orbital.ts, from which it imports the orbital schema and lazy page schema.

The first definitions are small. ConfigProvenanceRecord is an interface that records one substitution of a config knob into a render prop, so a consumer can trace a literal back to its knob. SchemaMetadata is the compiler-written metadata block. It holds version and timestamps, the provenance records keyed by orbital name, message sources, operator sites, dispatch facts, the protocol table and the server origin. Record types map string keys to values. The operator sites field uses a union of three string literals, client, server and any.

## Site metadata and the sign-in route
Lines: 96-141
DispatchFacts holds two string lists the browser kernel reads at dispatch. SiteMeta is an interface of site-level modifiers: origin, icon, name, signIn, entries and image. HOST_SIGN_IN_ROUTE is the constant /login, and the comment says every host provides this route itself and that it mirrors a constant in orbital-core. isHostSignInRoute strips trailing slashes with a regular expression and compares.

SiteMetaSchema validates the same fields. It checks the origin is a URL and the paths begin with a slash, and it is strict, so unknown keys are errors. MessageCatalogs is a nested record, locale to key to message. ResolvedMark records the orb version that resolved the program and a type contract version typed as the literal 2.

## The OrbitalSchema interface
Lines: 142-285
OrbitalSchema is an interface with many optional fields. The required ones are name and orbitals. The optional fields cover types, theme and themes, theme definitions written by the compiler for kernels that have no installed core, summary, version, domain context, design tokens and custom patterns, locales and formatLocale, messages, publicDir, the default store driver, egress origins, osGrants and deployment, inbound hook names, site, lazy pages, lazy programs, a lazy source, services, organism-level config, metadata, schema version, the identity ledger and dispatchKernel.

The lazyPrograms field is a record whose values are OrbitalSchema itself, a recursive type. An interface may refer to itself in its own members. DispatchKernel is a small interface of a trait name and a list of mounts, and DispatchKernelSchema validates it.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[orbitals]
A --> C[site]
A --> D[lazyPages]
A --> E[osGrants]
A --> F[12 more fields]
```

## The Zod schemas
Lines: 286-351
ConfigProvenanceRecordSchema and SchemaMetadataSchema repeat the types as Zod objects. OrbitalSchemaSchema is annotated z.ZodType of OrbitalSchema with an object input type, so the compiler checks the schema against the interface. It requires a non-empty name and at least one orbital, and uses z.lazy for lazyPrograms so the schema can refer to itself. Comments say the V4 identity fields are present so parse does not strip them, because Zod drops unknown keys by default.

## Persisted view and parse functions
Lines: 352-438
OrbitalSchemaWithTraits extends OrbitalSchema with a flattened traits array. The comment calls it a lossy persisted view that stores and streams use so list views need not walk every orbital.

parseOrbitalSchema calls OrbitalSchemaSchema.parse and throws a ZodError on bad data, and safeParseOrbitalSchema calls safeParse and returns a result object. Both take a RuntimeValue. OrbitalSchemaInput is z.input of the schema. The barrel file index.ts re-exports these, and any loader of a .orb file would call the parse functions.

```mermaid
flowchart LR
A[RuntimeValue] --> B[parseOrbitalSchema]
A --> C[safeParseOrbitalSchema]
B --> D[OrbitalSchemaSchema]
C --> D
D --> E[OrbitalSchema]
```
