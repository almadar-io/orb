## What this file is for
Lines: 1-17
ViolationAlert is a React molecule that displays a compliance violation. Its header comment says it is different from the generic Alert: it owns a structured ViolationRecord and an optional action to jump to the offending field, and it is meant for inspection and compliance forms.

It imports A11yProps from the core package, React, and several primitives from the renderer's core barrel (cn, useTranslate, VStack, HStack, Typography, Button). It also imports the sibling Alert molecule, which it wraps.

## Types
Lines: 18-56
ViolationRecord is an exported type alias for an object. It has an id, a law, an article and a message, plus an actionType that is a union of the literals measure, admin and penalty. The optional fields adminAction, penaltyAction, fieldId and tabId are marked with a question mark, meaning they may be absent.

ViolationAlertProps extends A11yProps, an interface extension that merges the accessibility props. It adds the violation, an optional severity, dismiss controls, a navigate callback, a compact flag, a className and a fallback message used by the playground render-ui path.

## Lookup tables
Lines: 58-68
actionTypeLabelKeys maps each action type to a translation key, and actionTypeIcons maps it to an icon name. Both are Record objects keyed by string. The translation keys are looked up later with the t function, so no display text is hard coded here.

## The component
Lines: 70-146
ViolationAlert is a function component with defaults for dismissible and compact. It builds resolvedViolation with the nullish coalescing operator: if violation is missing, it makes a placeholder record using the fallback message. The severity is derived: an explicit prop wins, otherwise measure gives warning and the other types give error.

The citation title comes from a translation with the law and article as parameters. The dismiss object is built with a conditional and then spread into the Alert props, so the dismiss props only appear when both dismissible and a handler exist. Spreading an object into JSX props is the way it adds optional props.

In compact mode the component returns a single Alert with the message as its child. Otherwise it computes navigate, which is the field id only when a handler exists, and renders an Alert with an actions slot holding a ghost button, and a VStack body showing the action type label, the message and the admin and penalty references when present. domPassthrough filters leftover props.

```mermaid
flowchart LR
A[ViolationRecord] --> B[ViolationAlert]
B -->|compact| C[Alert short]
B -->|full| D[Alert with actions]
```

## How the crate uses it
Lines: 148-148
The displayName is set for debugging tools. The component is a thin layer over Alert, and the molecules index in this folder is where it is exposed to the rest of the renderer. This file does not say which patterns bind to it.
