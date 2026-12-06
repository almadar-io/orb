# core/src/types

This folder holds the type definitions of `@almadar/core`. It describes what an application is (a schema made of orbitals), what an orbital is made of (an entity, traits and pages), and the supporting shapes: expressions, effects, events on the wire, identities, themes and validation errors. Most files pair a Zod schema with the TypeScript type derived from it. The folder is self-contained, and its header comments say so.

## Where it sits

```mermaid
flowchart TD
  schema[schema.ts]
  orbital[orbital.ts]
  trait[trait.ts]
  expr[expression.ts]
  index[index.ts]
  pkg[core package and others]
  expr --> trait
  trait --> orbital
  orbital --> schema
  schema --> index
  index --> pkg
```

Arrows point from a file to the ones that build on it. An expression is the base of guards and effects, a trait carries them, an orbital carries traits, and the schema is a list of orbitals. [`index.ts`](index.ts.md) forwards all of it to the rest of the package and to the packages downstream. The folder sits in [`core/src`](../index.md), which has the wider picture, and the [crate index](../../../index.md) shows how the package fits the shell.

## What it does, in plain terms

The folder is a vocabulary. A program is an `OrbitalSchema` ([`schema.ts`](schema.ts.md)). Each `Orbital` ([`orbital.ts`](orbital.ts.md)) is an entity times traits times pages. A trait ([`trait.ts`](trait.ts.md)) is a reusable state machine built from [state-machine types](state-machine.ts.md), and its transitions run [effects](effect.ts.md) written as [S-expressions](expression.ts.md).

Around that core, other files describe what crosses a boundary: the [event bus and wire grammar](bus.ts.md), the [client manifest](client-manifest.ts.md), the [effect result](effect-result.ts.md) a server reports back, [validation errors](validation.ts.md), and the [JSON primitives](json.ts.md) that every untyped value must pass through before a domain check narrows it.

## Key concepts

- **Orbital.** The atomic building block of an app: an entity, traits and pages ([`orbital.ts`](orbital.ts.md)).
- **S-expression.** A JSON array whose first element names an operator. Guards, effects and computed values are written this way ([`expression.ts`](expression.ts.md)).
- **Branded identity.** Prefix-tagged node ids and a workspace-scoped name ledger, minted by `mintId` ([`identity.ts`](identity.ts.md)).
- **Binding root.** The prefix of an `@` binding, such as entity or payload, which tells which runtime context resolves the rest of the path ([`binding.ts`](binding.ts.md)).
- **JsonValue.** Anything that crosses a boundary, such as a tool call argument, a file or an HTTP body, until a domain check narrows it ([`json.ts`](json.ts.md)).
- **Living schema.** The view of a schema as an attributed graph of orbitals, entities, traits, states and more ([`living.ts`](living.ts.md)).
- **Cascade delivery.** A delivery caused by an earlier event. [`visit-key.ts`](visit-key.ts.md) gives its one identity and mirrors a function in orbital-core.
- **Host port type.** The seam between a kernel effect and a host, such as the browser-tab port ([`tab-port.ts`](tab-port.ts.md)).

## How the code is organised

| Kind | Files |
|---|---|
| The program model | [`schema.ts`](schema.ts.md), [`orbital.ts`](orbital.ts.md), [`entity.ts`](entity.ts.md), [`field.ts`](field.ts.md), [`page.ts`](page.ts.md), [`trait.ts`](trait.ts.md), [`state-machine.ts`](state-machine.ts.md), [`service.ts`](service.ts.md) |
| Expressions and effects | [`expression.ts`](expression.ts.md), [`effect.ts`](effect.ts.md), [`effect-result.ts`](effect-result.ts.md), [`binding.ts`](binding.ts.md), [`bindings.ts`](bindings.ts.md), [`guard-holds.ts`](guard-holds.ts.md), [`context.ts`](context.ts.md) |
| Identity and history | [`identity.ts`](identity.ts.md), [`living.ts`](living.ts.md), [`changeset.ts`](changeset.ts.md), [`trait-index.ts`](trait-index.ts.md), [`projection.ts`](projection.ts.md) |
| Wire and runtime shapes | [`bus.ts`](bus.ts.md), [`sse.ts`](sse.ts.md), [`client-manifest.ts`](client-manifest.ts.md), [`row-set.ts`](row-set.ts.md), [`skeleton.ts`](skeleton.ts.md), [`gpu.ts`](gpu.ts.md), [`verification.ts`](verification.ts.md), [`observability.ts`](observability.ts.md) |
| Program reflection | [`program-inspection.ts`](program-inspection.ts.md), [`program-machine.ts`](program-machine.ts.md), [`plan.ts`](plan.ts.md), [`eval-spec.ts`](eval-spec.ts.md), [`validation.ts`](validation.ts.md) |
| Presentation | [`canvas-theme.ts`](canvas-theme.ts.md), [`a11y.ts`](a11y.ts.md), [`domain.ts`](domain.ts.md) (also the theme vocabulary), [`asset.ts`](asset.ts.md), [`surface.ts`](surface.ts.md), [`pattern.ts`](pattern.ts.md) |
| Host, user and agent | [`user.ts`](user.ts.md), [`os-grants.ts`](os-grants.ts.md), [`tab-port.ts`](tab-port.ts.md), [`agent.ts`](agent.ts.md), [`app.ts`](app.ts.md), [`behavior-value.ts`](behavior-value.ts.md) |
| Small helpers | [`json.ts`](json.ts.md), [`own-key.ts`](own-key.ts.md), [`visit-key.ts`](visit-key.ts.md) |

[`index.ts`](index.ts.md) is the barrel. It re-exports the files above, and some names are backward-compatibility aliases.

## Reading order

1. [`index.ts`](index.ts.md), to see the whole list of exports and how it is grouped.
2. [`schema.ts`](schema.ts.md) and [`orbital.ts`](orbital.ts.md), for the top of the model.
3. [`trait.ts`](trait.ts.md) and [`state-machine.ts`](state-machine.ts.md), for behavior.
4. [`expression.ts`](expression.ts.md) and [`effect.ts`](effect.ts.md), for guards and effects.
5. [`bus.ts`](bus.ts.md) and [`client-manifest.ts`](client-manifest.ts.md), for what travels between server and client.
6. [`json.ts`](json.ts.md), to see why unknown values are not allowed to leak.

## For contributors

**A change here is a contract change.** The package guide says downstream packages and the Rust compiler mirror these types. Describe the change and get owner sign-off first.

**Some types are generated.** [`os-grants.ts`](os-grants.ts.md) says its types come from the Rust `OsGrants` struct in orbital-core, and [`program-machine.ts`](program-machine.ts.md) says the plain types are generated too. Do not edit generated output. Change the source in the owning crate and regenerate.

**Keep types closed.** [`json.ts`](json.ts.md) exists so values stay `JsonValue` until narrowed. The project bans `as any`, `unknown` casts and `as unknown as X`. A missing field means the upstream type is wrong, so report it instead of shadow-typing it.

**Add a type in the matching file, then export it.** Define the Zod schema and derive the type with `z.infer`, then add the names to [`index.ts`](index.ts.md). Tests for this folder are in the package's `__tests__` folder.
