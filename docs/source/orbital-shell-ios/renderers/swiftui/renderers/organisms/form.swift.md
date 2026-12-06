## What this file is for
Lines: 1-11
This file is the shortest renderer in the organisms folder of the iOS shell's SwiftUI renderers. It gives the form pattern its entry point and hands all the work to the form section organism, which lives in another file. The tier comment says organisms are List, Form or ScrollView fragments.

The only item is FormRenderer, a free function marked ViewBuilder that returns AnyView, the type-erased view wrapper. Its parameters are props, an optional modifier view that this function does not use, and an escaping onEvent closure, which Swift requires to be marked because it can be called after the function returns.

## Filling in defaults
Lines: 12-20
The function creates a FormSectionOrganismView and passes it props produced by the merging method of AnyCodable, defined elsewhere, which adds or overrides keys. Three keys are set: fields, normalised by AtomKit.fieldDefs; submitEvent, taken from the props with a default of SAVE; and cancelEvent, with a default of CANCEL. The result is that a form pattern always has the event names the runtime expects, without the section view needing to know whether it is a form or a section.

```mermaid
flowchart LR
A[props] --> B[merging defaults]
B --> C[FormSectionOrganismView]
```

## How the rest of the crate uses it
Lines: 20-20
FormSectionOrganismView, defined in form_section.swift, does the layout, validation and submission. A registry defined elsewhere maps the form pattern name to this function and the form section pattern to FormSectionRenderer, so both reach the same view with different default event names.
