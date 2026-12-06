## What this file is for
Lines: 1-14
This file defines how the visual canvas asks the host what a selected element allows the user to change. The header explains the split: the host knows the language, including an embedded behavior's knobs, data bindings and topology an atom owns, while the canvas only asks. With no host answer, every prop is editable, because an inline render-ui is the canvas's to edit.

It imports createContext from React and the types DomainQuestion, DomainQuestionAnswer and EditFocus from core.

ElementPropAccess is a discriminated union on the editable field. When editable is true it may carry a knob name, meaning the prop is a knob of the element's call site, edited in Settings. When false, it carries a reason of bound, fixed or loading, and a detail string. The reason is a closed set, so the UI can switch over it.

## Knobs and settings
Lines: 15-34
ElementKnob has a key, a DomainQuestion and an optional answer typed as a union with undefined. ElementSettings names the trait whose call site sets the knobs and holds them as a ReadonlyArray. ElementEditAccess has a prop function from a name to an ElementPropAccess, and optional partOf and settings fields for the inspector. A function-valued field lets the host compute answers lazily.

```mermaid
classDiagram
ElementEditAccess --> ElementPropAccess : prop
ElementEditAccess --> ElementSettings : settings
ElementSettings --> ElementKnob : knobs
```

## The resolver and helper
Lines: 35-50
ElementEditAccessResolver is a function type from an EditFocus to an ElementEditAccess. EDITABLE is the shared constant for the permissive answer. ElementEditAccessContext is a React context holding a resolver or null, with a null default for no host answer.

propAccessAt takes the resolver, a focus that may be null or undefined, and a prop name. If the resolver or focus is missing, it returns EDITABLE; otherwise it asks the resolver for the element and then for the prop. This single default keeps every caller from repeating the no-answer rule.

The builder provides the context and the canvas inspector components, defined elsewhere, read it through propAccessAt.
