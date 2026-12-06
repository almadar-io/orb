## What this file is for
Lines: 1-31
This file renders the violation-alert pattern, an alert that names a legal violation: a law, an article, a message and a type of action. The doc comment says it is the web ViolationAlert built on top of the alert pattern, so most of the work is to build an alert spec and hand it to the registry. ViolationAlertRenderer has a NAME constant.

text is a small builder for typography specs with optional color and weight. The optional pieces are pushed onto a Vec of pairs only when present, which keeps the spec free of empty fields.

```mermaid
flowchart LR
A[violation] --> B[alert spec]
B --> C[registry]
D[body specs] --> B
```

## Small helpers
Lines: 32-56
labelled builds an hstack spec with a muted caption and a bold value, with wrapping enabled. callback reads a prop and returns it only if it is not Null and not an empty string, using filter and cloned. This gives Option<Value>, so a missing or blank callback is the same as none.

## Reading the violation
Lines: 57-118
The impl of DioxusPatternRenderer names the pattern. render takes the violation object from the props, or builds a default object with an unknown id and a fallback message when it is missing or Null. unwrap_or_else with a closure builds the default only when needed.

The law, article, message and action type are read. The severity comes from the props, or from the action type: warning for measure and error otherwise. The if else expression is followed by .to_string(), so both arms are made owned together. A citation string combines the law and the article. A match on the action type picks an icon, with None for unknown types.

The fields Vec starts with the passthrough fields and then gets the variant, the icon, the title and, if the alert is dismissible and has an onDismiss callback, those two fields. The if let with a tuple checks a bool and an Option in one pattern.

## Compact and full forms
Lines: 119-155
In compact mode the code adds a className and the message and returns the alert spec right away through the registry, so the alert is one line. In full mode the className is added if not empty. If the violation names a field and the program gave an onNavigateToField callback, an action button spec is added to the actions array. The tuple pattern with false checks that the field id is not empty, which shows that patterns can match literal values.

```mermaid
stateDiagram-v2
[*] --> Compact : compact true
[*] --> Full : default
```

## The body and use
Lines: 156-193
type_label maps the action type to a human readable label. The body is a Vec of specs: the type label, the message and, if present, labelled lines for the administrative action and the penalty action, with translated labels. They are wrapped in a vstack and added to the fields as the alert's children. The final line renders the alert spec. The registry maps violation-alert to this renderer, and the alert, button and typography renderers are defined in other files.
