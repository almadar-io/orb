<!-- Generated from the Orb site docs (/docs/core-concepts/standard-library) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# The standard library

Hundreds of behaviors, from lists and forms to games and learning instruments, ready to import and bind.

`@almadar/std` is the public standard library: behaviors you import with `uses Alias from "std/behaviors/<name>"`. Each one is an orbital with its own state machines, already validated and verified. You bind it to your data and set its knobs.

<a id="tiers"></a>

## Two tiers

- **Atoms** represent one orbital and own their state machine outright: a list, a modal form, a wizard, a calendar, a book reader.
- **Organisms** collect several orbitals into a larger flow by importing atoms.

There is also one `ui-*` behavior per UI pattern, generated directly from the pattern registry: their config knobs are the pattern's props.

<a id="topics"></a>

## Topics

| Topic | What is in it |
|---|---|
| UI core | Lists, forms, modals, wizards, detail pages, dashboards, readers, the page frame |
| Games | Game shells, boards, physics and tick-driven engines |
| Learning | Instruments for teaching: simulations, graders, drills, labs |
| AVL | Behaviors that draw programs: state machines, module cards |
| Agents | Assistant threads, tool calls, memory |
| Infrastructure | Sessions, files, integrations, the page and browser substrate |
| Machine learning | Datasets, training and inference |

The [behavior reference](../reference/behaviors.md) lists every behavior with its traits, events and knobs.

<a id="using"></a>

## Using one

```clojure
uses Wizard from "std/behaviors/std-wizard"

trait Onboarding = Wizard.traits.WizardForm -> Applicant {
  config {
    title: "Join the team"
  }
}
```

Read a behavior's entry in the reference to see what it emits; to react, add a sibling trait that listens for those events.

<a id="your-own"></a>

## Your own behaviors

The same rules apply to blocks you write. A block in `blocks/Invoices.lolo` is imported as `uses Invoices from "@app/blocks/Invoices"`, and behavior packages (any npm package whose `package.json` declares an `orb` block) install with `orb add <package>`.

<a id="next"></a>

## Next

[Localization](../core-concepts/localization.md) shows how one program ships in several languages.

---

← [UI patterns](../core-concepts/patterns.md) · [Localization](../core-concepts/localization.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/standard-library)
