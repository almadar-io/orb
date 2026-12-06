## What this file is for
Lines: 1-28
Spinner is the loading indicator atom. It imports LOADING_STATE_MARKER, a runtime value from the core package, along with the A11yProps type, Icon and the translate hook. SpinnerSize is a union of xs, sm, md and lg. SpinnerProps extends the div attributes minus the A11yProps keys, plus A11yProps, and adds size and overlay. The doc tags give role status and a css motion.

sizeStyles is a Record from size to a height and width class.

## The glyph
Lines: 30-45
SpinnerGlyph is a small function component with an inline props type. It returns a fragment with two spans. One draws theme artwork as a background image from a CSS variable, and the other draws a spinning loader Icon. Both are shown or hidden by CSS variables in their display style, so a theme can swap the icon for its own loading picture without any JavaScript choosing between them. The mark span is aria-hidden.

```mermaid
flowchart LR
A[Spinner] --> B[SpinnerGlyph]
B --> C[theme artwork span]
B --> D[loader Icon]
```

## The Spinner component
Lines: 47-84
Spinner is a forwardRef over a div. It reads the translate function. With overlay true it returns an absolutely positioned, centered backdrop with a blur, and otherwise an inline div. Both have role status and a translated aria-label for loading.

Both spread an object with a computed key, taking the marker from LOADING_STATE_MARKER, set to an empty string. A computed property name in square brackets lets a constant decide the attribute name. This attribute lets other tools recognise a loading state. The remaining props are spread last. Many components elsewhere in the crate, such as InfiniteScrollSentinel, render Spinner.
