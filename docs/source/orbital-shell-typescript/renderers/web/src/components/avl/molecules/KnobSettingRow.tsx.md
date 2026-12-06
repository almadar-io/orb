## What this file is for
Lines: 1-22

This file defines KnobSettingRow, which the header describes as one knob of a call site, edited with its questionnaire field and set on the call site through the knob's own question. It turns the answer into mutations with the core function answerToMutations and then emits a UI:TRAIT_CONFIG_CHANGE event. A click to choose knob commits at once, and a typed one commits when its field loses focus. The inspector's Settings list and the studio's knob search share it. It sits in the avl molecules folder of the web renderer.

The imports are React hooks, the types DomainQuestionAnswer and DomainQuestionInputType and the function answerToMutations from the core package, Box, Typography and useEventBus from the renderer core, the KnobField sibling and the ElementKnob type from lib/element-edit-access. COMMIT_ON_CHANGE is a ReadonlySet of input types, boolean, enum, persistence and multiselect, which commit as soon as they change. KnobSettingRowProps has a knob and an editable flag.

## State and commit
Lines: 23-46

The function takes the props and keeps a draft of the answer, starting with the knob's value, and a dirty flag. commit is a useCallback. It loops over the mutations that answerToMutations returns for the knob's mutation template, the value and the question. The loop skips every mutation whose kind is not set-trait-override-config, using continue, so only those narrowed ones reach the emit. For each one it emits UI:TRAIT_CONFIG_CHANGE on the event bus with the orbital name, trait name, key and the value as JSON text. The core function owns the meaning of the answer; this file only forwards.

handleChange stores the new draft. If the input type is in the commit on change set, it commits at once and returns. Otherwise it marks the row dirty. handleBlur commits the draft only if the row is dirty and the draft exists, and clears the flag first.

```mermaid
stateDiagram-v2
[*] --> Clean
Clean --> Dirty : typed change
Dirty --> Clean : blur and commit
Clean --> Clean : click choice commits
```

## The row
Lines: 47-65

The returned Box has the blur handler. React's onBlur on a parent fires when a child loses focus, because React blur events bubble. It shows the question text, optional help text, and then either the KnobField with the draft and handleChange when editable is true, or a read only line. The read only text shows a dash for undefined or null, JSON for objects and String otherwise, using nested ternaries. The last line sets displayName.

## How the crate uses it
Lines: 64-64

The file exports the props type and the function. The header names the inspector's Settings list and the studio's knob search as its users, which are defined elsewhere.
