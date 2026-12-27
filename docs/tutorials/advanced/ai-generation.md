<!-- Generated from the Orb site docs (/docs/tutorials/advanced/ai-generation) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Generating programs with AI

Describe an app in words and let the orb agent write the program, with the compiler checking every step.

Because an Orb program is small, typed and checked, it is a good target for a language model. The model writes `.lolo`; the compiler, not the model, decides whether it is right.

<a id="agent"></a>

## The orb agent

Running `orb` with no command starts an interactive agent session:

```bash
orb "Build a task board with columns for todo, doing and done"
orb --last "Add a due date to each task"
orb --list
```

The agent plans the orbitals, writes the program, and runs `orb validate` after every change. A program that does not validate is not finished: the agent reads the errors and fixes them. `--autonomy` decides how often it stops for you: `full` runs through, `balanced` (the default) pauses to show you the state machines, `cautious` pauses at every step.

<a id="why"></a>

## Why it works

- **Composition first.** Most requests match a behavior in the standard library. The agent binds it to your data instead of inventing a state machine, so the result is code that has already been verified.
- **One closed vocabulary.** Every operator, pattern and prop comes from a registry. A made-up name is a validation error, not a silent bug.
- **Checkable rules.** Guards are where requirements go, so each rule is written where you can read it.

<a id="review"></a>

## Reviewing the result

Read the program, not generated code. Look for the states, the guards and what each event does. `orb validate` checks the program, `orb serve` lets you try it, and the [AVL](../../reference/avl.md) views draw each trait as a diagram.

<a id="fix"></a>

## Fixing a program

```bash
orb fix app.lolo
```

`orb fix` hands the validator's errors to the agent and applies its corrections, then validates again.

<a id="studio"></a>

## In the studio

Almadar Studio puts the same loop behind a chat: describe an app, watch it assemble from building blocks, and edit it on a canvas where each orbital and state machine is drawn. Everything it builds is a `.lolo` program you can open, validate and compile yourself.

---

← [A full app](../../tutorials/advanced/full-app.md) · [Operators](../../reference/operators.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/advanced/ai-generation)
