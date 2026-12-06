# src/phases/inline

This folder is the inline phase. It runs between enrich and resolve and turns every external reference in a program into a full local definition. When an orbital says it uses another behavior under an alias and then writes `Alias.entity`, `Alias.traits.Name`, `Alias.pages.Name`, `Alias.theme` or `Alias.services.Name`, the entity, trait, page, theme or service comes out copied in and adjusted. It is the largest folder in the compiler, about 35,000 lines.

## Where it sits

It is a child of [src/phases](../index.md) in [orbital-compiler](../../../index.md). The loader finds the imported behaviors it folds in, and the validation helpers it borrows keep the rewriter and the checker in agreement. Compose, enrich, validate and resolve run after it.

```mermaid
flowchart TD
  loader[loader]
  validation[validation rules]
  inline[inline]
  compose[compose]
  resolve[resolve]
  loader --> inline
  validation --> inline
  inline --> compose
  compose --> resolve
```

Arrows point from a thing to the things that use it. The rewriter reuses position rules from the [validation](../validation/index.md) folder, and the compile pipeline in [mod.rs](../mod.rs.md) runs inline before compose.

## What it does, in plain terms

For each orbital, the phase parses reference strings, looks up the alias in a table of loaded orbitals, and fetches the definition. It clones the upstream definition and applies the caller's overrides: a new name, a rebound linked entity, config values, event renames, field renames, replacement listens and an emit scope. Then it retargets every name inside the copy by walking its expression trees.

After all orbitals are inlined, whole-schema passes tidy up. They make ids unique when one atom is used twice, qualify local type names, resolve sigil types such as `@payload` with a knob, and rebuild each trait's effect row from the substituted bodies.

## Key concepts

- **Reference.** A string such as `Alias.traits.TraitName`, parsed into one of six forms: entity, trait, page, theme, service or orbital. See [context.rs](context.rs.md).
- **InlineContext.** The lookup table from an import alias to the orbitals loaded under it. See [context.rs](context.rs.md).
- **Override.** The call-site settings that are folded into an imported definition. See [trait.rs](trait.rs.md) and [entity.rs](entity.rs.md).
- **Name hygiene.** An atom used several times would share its event and trait ids, so a pass gives each later copy a new, deterministic id. See [event_id_hygiene.rs](event_id_hygiene.rs.md) and [trait_id_hygiene.rs](trait_id_hygiene.rs.md).
- **Qualified type names.** A behavior's local types become `Behavior::Type` once they cross into a composing program (rule R13). See [qualify.rs](qualify.rs.md).
- **Sigil types.** `@payload` with a knob, `@entity` and `@user`, resolved after every orbital is inlined. Resolution is total, and a sentinel never degrades to `object`. See [sigil_types.rs](sigil_types.rs.md).
- **Splice.** A render-only trait referenced inside a lambda is copied in place of the reference string. Eligibility is structural, never by name. See [splice.rs](splice.rs.md).
- **Effect row.** The set of effects a trait performs, rebuilt after inlining so a resource check really checks. See [effect_row.rs](effect_row.rs.md).

## How the code is organised

| Kind | Files |
|---|---|
| Root | [mod.rs](mod.rs.md): `InlineError`, the inline codes registry, `InlineConfig` and the session that records references. |
| Reference lookup | [context.rs](context.rs.md). |
| One file per construct | [trait.rs](trait.rs.md) (the largest), [entity.rs](entity.rs.md), [page.rs](page.rs.md), [service.rs](service.rs.md), [orbital.rs](orbital.rs.md) (splicing in a whole imported orbital and its closure). |
| Rewriting | [rewrite.rs](rewrite.rs.md): identifier rewriting and config-binding substitution over expression trees. |
| Whole-schema passes | [qualify.rs](qualify.rs.md), [sigil_types.rs](sigil_types.rs.md), [effect_row.rs](effect_row.rs.md), [trait_value_refs.rs](trait_value_refs.rs.md), [splice.rs](splice.rs.md), [host_entity.rs](host_entity.rs.md). |
| Hygiene | [event_id_hygiene.rs](event_id_hygiene.rs.md), [trait_id_hygiene.rs](trait_id_hygiene.rs.md), [identity_normalize.rs](identity_normalize.rs.md) (runs before inlining). |

## Reading order

1. [mod.rs](mod.rs.md), for the error type and the session.
2. [context.rs](context.rs.md), for how a reference is parsed and found.
3. [entity.rs](entity.rs.md), the simplest merge.
4. [trait.rs](trait.rs.md), for the main work of folding in a trait.
5. [rewrite.rs](rewrite.rs.md), for how names are retargeted.
6. [event_id_hygiene.rs](event_id_hygiene.rs.md), for the id rules.
7. [sigil_types.rs](sigil_types.rs.md), for the pass that needs every orbital inlined first.

## For contributors

**Errors carry a path and a code.** `InlineError` variants hold a source-tagged path such as `orbitals[name=X].traits[5]`, and `structured_code` returns a stable code. Codes the validator does not own are registered in `INLINE_CODES` in [mod.rs](mod.rs.md), and a test checks they are unique.

**Keep resolve pure.** [mod.rs](mod.rs.md) sets `RENAME_UNSTAMPED` to an empty string so rename records carry no wall-clock time. Hygiene passes use `derive_id`, which is deterministic and uses no randomness, so repeated runs give the same result.

**Match the twin.** The orbital import code must match a JavaScript resolver in observable output, so every rename and id rule agrees with it. Do not change a rule on one side.

**Reuse validator rules.** The rewriter takes position rules from the validation folder so it and the checker agree on what a shape means. Add a new rule there, not a copy here.

**Tests.** Run `cargo test -p orbital-compiler` with a name filter. [host_entity.rs](host_entity.rs.md) holds end-to-end tests through `inline_schema` against a parity fixture.
