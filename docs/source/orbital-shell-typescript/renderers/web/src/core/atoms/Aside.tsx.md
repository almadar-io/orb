## What this file is for
Lines: 1-24
This file defines Aside, a small core atom that wraps the native HTML aside landmark element. The header says it owns the raw HTML so that molecules such as side panels, navigation rails and callouts can compose the semantic aside without writing a raw element themselves. This follows a rule of the renderer that only atoms hold raw tags.

It imports A11yProps from @almadar/core and the cn class helper from the lib folder. A doc tag named capabilities lists phrases such as settings navigation sidebar and side navigation rail, which the pattern tools use to find the atom for a request in natural language.

AsideProps extends the HTML attributes of an HTMLElement, minus the keys that A11yProps already defines, plus A11yProps itself, and adds className and children. Omit followed by an intersection is how this file avoids two definitions of the same accessibility props.

```mermaid
flowchart LR
A[AsideProps] --> B[Aside]
C[cn] --> B
B --> D[aside element]
```

## The component
Lines: 26-34
Aside is made with React.forwardRef, which lets a parent reach the underlying aside element. The two generic arguments name the element type, HTMLElement, and the props type. The render function takes the props and the ref, passes the ref, the class name made by cn and the remaining props to an aside element, and renders the children. A final line sets displayName so debugging tools show a readable name.

## How the crate uses it
Lines: 34-34
The file does not show its users. As its header says, the molecules that need a side landmark compose it. Those molecules are defined elsewhere.
