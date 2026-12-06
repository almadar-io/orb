## What this file is for
Lines: 1-21
This file wraps the native dialog element as an atom called Dialog. Its header comment says why: it owns the raw HTML so that molecules such as Modal and ConfirmDialog can build on it without writing HTML themselves. It sets role to dialog and aria-modal to true by default.

DialogProps is an interface that extends two things. The first is the standard React dialog attributes with the keys of A11yProps removed, using Omit and keyof. Omit builds a type without the named keys, which avoids a clash between React's own aria types and the project's A11yProps. The second is A11yProps itself. It adds className and children.

```mermaid
classDiagram
DialogProps --> A11yProps : extends
DialogProps --> DialogHTMLAttributes : extends minus A11y keys
Dialog --> DialogProps : takes
```

## The forwardRef component
Lines: 23-46
Dialog is created with React.forwardRef, which takes a render function receiving props and a ref and returns a component that passes the ref through to the underlying element. Generic arguments name the element type, HTMLDialogElement, and the props type. This lets a parent call methods such as showModal on the real node.

Destructuring sets the defaults: role is dialog and aria-modal is true. Both can be overridden for non-modal use. className goes through cn, a class joiner, and the remaining props are spread onto the dialog element, so every native attribute works.

The body is a single expression, an arrow function that returns JSX without braces. The displayName line is needed because forwardRef components otherwise show as anonymous in tools. Modal-style molecules elsewhere in the crate compose this atom.
