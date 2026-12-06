## What this file is for
Lines: 1-43
This file renders the form-field pattern for the Dioxus renderer: a label, one control, and an error or hint line, wired together for accessibility. It is the web FormField molecule in native form. FormFieldRenderer is a unit struct, and its render method wraps a component called FormFieldBody in rsx with owned copies of the props, the view and the registry.

NEXT_FIELD is a static AtomicU64 that counts generated ids. An atomic is a number that threads can update without a lock, and fetch_add with Ordering::Relaxed returns the old value and adds one, with no ordering guarantee between threads, which is enough for a counter. FormFieldBodyProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders.

## Finding the field and its ids
Lines: 45-76
FormFieldBody is a function component. use_hook runs its closure once per component and keeps the result, so the generated id stays the same across renders. The code reads the label, required flag, error and hint, filtering empty strings to None.

The control is the single child pattern. A match on children.as_slice() with the slice pattern [(spec, None)] matches exactly one child with no source trait and takes its object. A slice pattern checks length and shape at once. The field id comes from the control's own id or the generated one, and hint and error ids are made from it by adding a suffix. message_id picks the error id first, then the hint id.

```mermaid
flowchart LR
A[children] --> B[single control]
B --> C[field id]
C --> D[hint id]
C --> E[error id]
D --> F[aria-describedby]
E --> F
```

## Wiring the control
Lines: 77-101
When there is a single control, the code copies its object, appends the message id to any existing aria-describedby by chaining iterators with into_iter and chain, joins the ids with spaces and sets the id. If there is an error it sets aria-invalid. The updated object is rendered through the registry. When the children are not a single control, they are rendered as they are with render_child.

Because the spec is plain data in a map, the renderer can add accessibility attributes without knowing which pattern the control is.

## The label, messages and output
Lines: 102-148
The label spec uses the label pattern with htmlFor pointing at the field id. The error spec is a caption in the error color, and the hint spec is a muted caption shown only when there is no error, through filter on the Option. Each carries the id that aria-describedby points to.

passthrough_attrs, from the renderer module, copies DOM attributes from the props. The output is a column div with the label, the control, and the optional error and hint. The registry module registers FormFieldRenderer under form-field, and form patterns wrap their inputs in it so labels and errors are connected in the same way everywhere.

```mermaid
sequenceDiagram
participant R as Registry
participant F as FormFieldBody
participant C as control spec
R->>F: render props
F->>C: id and aria attributes
C-->>F: Element
```
