## What this file is for
Lines: 1-46
ThemeToggle is a button atom that switches between light and dark mode. It shows a sun or a moon icon and can show a text label. It is a client component and imports Icon, cn, the useTheme hook from the providers folder, and the translate hook.

ThemeToggleProps extends A11yProps with className, size, showLabel and four optional strings: two accessible action labels and two visible labels. Letting the caller pass these lets a host override the translated defaults. Two plain objects, sizeClasses and iconSizes, map the three sizes to padding and icon classes.

## The component
Lines: 48-116
ThemeToggle is a React.FC with defaults of medium and no label. useTheme, defined in the theme context, returns resolvedMode and toggleMode. The word resolved suggests the mode after any system preference has been applied, but the context's logic is not in this file.

isDark is a boolean computed from resolvedMode. switchLabel is chosen with a ternary: in dark mode it is the switch-to-light label, taken from the prop or from a translation using nullish coalescing, and otherwise the switch-to-dark one. Naming the action rather than the current state is the usual way to label a toggle button.

The button has type button, so it never submits a form, and its click handler is toggleMode directly. It uses the label for aria-label, unless the caller passed one, and for the title tooltip. The icon is a sun when the mode is dark and a moon when it is light, so the icon shows the target mode. The visible text appears when showLabel is true, with the same chosen pair.

```mermaid
stateDiagram-v2
[*] --> Light
Light --> Dark : toggleMode
Dark --> Light : toggleMode
```

Headers and settings panels elsewhere in the crate render this atom, while the theme provider owns the state.
