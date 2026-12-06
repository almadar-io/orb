## What this file is for
Lines: 1-19
This file defines FormRenderer, an organism-tier Compose renderer for a form. It does very little itself: it prepares the field list and initial data, sets default event names, and hands everything to FormSectionRenderer, defined in a sibling file. It has the usual props, Modifier and onEvent signature.

## Merging field overrides
Lines: 20-27
The root object is read with a safe cast. fieldOverrides is an array of objects. Each field in the fields array is mapped: the name comes from name or field, with orEmpty turning a null into an empty string. If an override exists with the same name, the field object is merged with only the label, placeholder and hint keys of the override, picked with filterKeys. Fields that are not objects, or have no override, pass through unchanged. So an override can change text but never the field's type or binding, which is a deliberate limit.

```mermaid
flowchart LR
A[fields] --> C[merge]
B[fieldOverrides] --> C
C --> D[fields with text overrides]
```

## Initial data and delegation
Lines: 28-41
The initial values are the entity object plus the initialData object, combined with the plus operator on maps where later keys win. Then FormSectionRenderer is called with the props merged with the new fields array, the initial data, a submitEvent defaulting to SAVE and a cancelEvent defaulting to CANCEL. The same modifier and onEvent pass through, so submit and cancel reach the runtime through the section renderer.

```mermaid
sequenceDiagram
Shell->>FormRenderer: props
FormRenderer->>FormSectionRenderer: merged props
FormSectionRenderer->>onEvent: SAVE or CANCEL
```

The shell resolves this renderer by pattern name. The form section renderer, which draws the fields, is defined in its own file in the same package.
