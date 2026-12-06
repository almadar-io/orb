## What this file is for
Lines: 1-14
Label is the smallest form atom: a styled label element with an optional required star. It imports React, A11yProps and cn. LabelProps extends the native label attributes with the A11yProps keys removed and also A11yProps, a pattern repeated across atoms to avoid duplicate attribute types. Its own fields are className, text, htmlFor and required.

## The component
Lines: 16-35
Label uses React.forwardRef over HTMLLabelElement. The render function destructures className, required and children and spreads the rest, which includes htmlFor, onto the label. The class list comes from cn. After the children, a star span appears only when required is true, using the and operator. The star is aria-hidden because the field itself carries aria-required.

```mermaid
flowchart LR
A[LabelProps] --> B[Label]
B --> C[label element]
B --> D[required star]
```

Note that the text prop is declared but the body renders children, so text is handled elsewhere or is carried in the spread. Form molecules in the crate use this atom to name fields.
