# tooling/eslint/rules

This folder holds the lint rules of `@almadar/eslint-plugin`, one file per rule. Together they keep the web renderer's components pure render and keep the TypeScript packages type-safe. A rule is a CommonJS module that exports a `meta` object and a `create` function. The plugin entry loads each one and gives it a name.

## Where it sits

```mermaid
flowchart LR
  helpers[utils/helpers.js]
  rules[rules/*.js]
  entry[index.js]
  eslint[ESLint in each package]
  helpers --> rules
  rules --> entry
  entry --> eslint
```

Arrows point from a thing to the code that uses it. Most rules import path predicates and banned-name lists from [`../utils/helpers.js`](../utils/helpers.js.md). The plugin entry [`../index.js`](../index.js.md) requires every rule and registers it. Packages then turn rules on in their own ESLint config. The folder belongs to the plugin package under `tooling/`; the [crate index](../../../index.md) lists it among the tooling packages.

## What it does, in plain terms

Each rule watches for one habit the project forbids or prefers, and reports it with a message that says what to do instead. Some rules are errors (`problem`) and some are suggestions. The path predicates decide which files a rule applies to: a template file, an organism folder, an atom or molecule folder, a story file or a service package.

For example, [`no-raw-dom-elements.js`](no-raw-dom-elements.js.md) stops raw HTML in JSX so code uses the renderer's components. [`no-as-any.js`](no-as-any.js.md) bans the `as any` cast. [`template-no-hooks.js`](template-no-hooks.js.md) keeps templates pure functions of their entity props, because templates are flattened into data.

## Key concepts

- **Rule module.** A file with `meta` (type, description, messages) and `create` (the visitor). [`no-as-any.js`](no-as-any.js.md) is the shortest and shows the whole shape.
- **Closed circuit.** A component emits events and the runtime wires them. [`no-use-navigate.js`](no-use-navigate.js.md) forbids `useNavigate` and asks for a `UI:NAVIGATE` event, and [`event-naming-convention.js`](event-naming-convention.js.md) fixes the `UI:` event name shape.
- **Organism, template, atom and molecule.** The component kinds the rules treat differently. Organisms are declarative, templates are flattened into data, atoms and molecules take plain typed props.
- **Flattening.** Templates become serialisable data, so callbacks, hooks, iteration and local variables cannot survive ([`template-no-callbacks.js`](template-no-callbacks.js.md)).
- **Service rules.** A group for service packages: lazy and resettable singletons, store isolation, one EventBus and declared externals ([`service-lazy-singleton.js`](service-lazy-singleton.js.md)).
- **Type escape hatches.** Rules against `as any`, `unknown`, `Record<string, unknown>`, double casts and the JSON round trip.

## How the code is organised

| Kind | Rules |
|---|---|
| Type safety | [`no-as-any.js`](no-as-any.js.md), [`no-as-unknown-as.js`](no-as-unknown-as.js.md), [`no-unknown-type.js`](no-unknown-type.js.md), [`no-record-string-unknown.js`](no-record-string-unknown.js.md), [`no-json-roundtrip.js`](no-json-roundtrip.js.md), [`no-entity-string-type.js`](no-entity-string-type.js.md), [`no-import-generated.js`](no-import-generated.js.md) |
| Components in general | [`no-raw-dom-elements.js`](no-raw-dom-elements.js.md), [`no-hardcoded-colors.js`](no-hardcoded-colors.js.md), [`no-type-prop.js`](no-type-prop.js.md), [`no-use-navigate.js`](no-use-navigate.js.md), [`require-display-name.js`](require-display-name.js.md), [`require-translate.js`](require-translate.js.md), [`require-stories.js`](require-stories.js.md), [`event-naming-convention.js`](event-naming-convention.js.md) |
| Atoms and molecules | [`atom-molecule-no-entity-prop.js`](atom-molecule-no-entity-prop.js.md) |
| Organisms | [`organism-no-auto-fetch.js`](organism-no-auto-fetch.js.md), [`organism-no-data-state.js`](organism-no-data-state.js.md), [`organism-no-callback-props.js`](organism-no-callback-props.js.md), [`organism-extends-entity-display.js`](organism-extends-entity-display.js.md), [`organism-require-entity-row.js`](organism-require-entity-row.js.md), [`organism-rendering-state-only.js`](organism-rendering-state-only.js.md), [`require-closed-circuit-props.js`](require-closed-circuit-props.js.md), [`require-event-bus.js`](require-event-bus.js.md) |
| Templates | [`template-extends-base.js`](template-extends-base.js.md), [`template-no-callbacks.js`](template-no-callbacks.js.md), [`template-no-hooks.js`](template-no-hooks.js.md), [`template-no-iteration.js`](template-no-iteration.js.md), [`template-no-local-variables.js`](template-no-local-variables.js.md), [`template-serializable-props.js`](template-serializable-props.js.md) |
| Behaviors | [`behavior-no-organisms.js`](behavior-no-organisms.js.md) keeps behavior files to atom and molecule patterns. |
| Services | [`service-barrel-complete.js`](service-barrel-complete.js.md), [`service-event-name-screaming.js`](service-event-name-screaming.js.md), [`service-eventbus-singleton.js`](service-eventbus-singleton.js.md), [`service-external-declared.js`](service-external-declared.js.md), [`service-integration-extends-base.js`](service-integration-extends-base.js.md), [`service-lazy-singleton.js`](service-lazy-singleton.js.md), [`service-no-inline-queries.js`](service-no-inline-queries.js.md), [`service-no-module-side-effects.js`](service-no-module-side-effects.js.md), [`service-no-workspace-refs.js`](service-no-workspace-refs.js.md), [`service-singleton-resettable.js`](service-singleton-resettable.js.md), [`service-store-isolation.js`](service-store-isolation.js.md), [`service-subpath-match-tsup.js`](service-subpath-match-tsup.js.md), [`service-use-eventbus.js`](service-use-eventbus.js.md) |

## Reading order

1. [`../index.js`](../index.js.md), to see how rules are loaded and grouped.
2. [`no-as-any.js`](no-as-any.js.md), the shortest rule, for the shape every rule shares.
3. [`../utils/helpers.js`](../utils/helpers.js.md), for the path predicates the rules use.
4. [`no-raw-dom-elements.js`](no-raw-dom-elements.js.md), a rule that uses allow and block lists.
5. [`template-no-hooks.js`](template-no-hooks.js.md), for the template group.
6. [`organism-no-data-state.js`](organism-no-data-state.js.md), for the organism group.
7. [`no-json-roundtrip.js`](no-json-roundtrip.js.md), for a rule that tracks a binding across two statements.

## For contributors

**Add a rule as a new file, then register it.** Create the module here, require it in [`../index.js`](../index.js.md) and add it to the exported rules. Reuse the predicates in [`../utils/helpers.js`](../utils/helpers.js.md) instead of writing a new path test.

**Tests live outside this folder.** The package keeps its tests in `__tests__`. The ones present cover [`no-as-unknown-as.js`](no-as-unknown-as.js.md) and [`no-json-roundtrip.js`](no-json-roundtrip.js.md). Per the package guide, a new rule starts with a failing test that uses the real rule, and each positive case has a control.

**Rules mirror project rules.** The type rules cite the project's type-safety rules, and the JSON round trip rule matches the `.lolo` ban on re-parsing a stringified value. If a project rule changes, change the rule here with it. The guide says to describe a gap in the report instead of patching a sibling package.

**Run lint the strict way.** Lint touched files with `pnpm exec eslint --no-warn-ignored --max-warnings 0`. The `dist/` output is generated and is never edited by hand.
