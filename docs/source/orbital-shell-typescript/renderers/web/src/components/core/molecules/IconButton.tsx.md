## What this file is for
Lines: 1-13

IconButton is a React molecule in the web renderer of the TypeScript shell. The header calls it the one icon only control. Its label is required because it is the button's accessible name and, on hover or focus, its tooltip. Touch screens get no tooltip, since a tap is the action.

The file imports Button and its ButtonProps type, the Icon atom, a Tooltip from a sibling file and the useMediaQuery hook. A doc tag, accessibleName label, tells tooling that the label prop provides the accessible name.

## Props
Lines: 14-21

IconButtonProps extends Omit of ButtonProps with a union of keys removed: children, label, icon, the left and right icons and iconRight. Omit builds a type without those keys, so the compiler stops a caller from passing a child or a second icon. The interface then adds its own icon, typed IconInput, a required label string and an optional tooltip position.

```mermaid
classDiagram
ButtonProps <|-- IconButtonProps
IconButtonProps --> IconInput : icon
IconButtonProps --> TooltipPosition : tooltipPosition
```

## The component
Lines: 22-43

IconButton is made with React.forwardRef, which lets a parent attach a ref to the real button element. The two type parameters give the element type and the props type. The render function destructures the props with defaults of right for the tooltip position, ghost for the variant and sm for the size.

useMediaQuery with the hover none query decides whether the device is a touch screen. The button is a Button with the variant, size, an aria-label from the label, and classes that center the content, remove horizontal padding and keep a square aspect ratio. The remaining props are spread after, so a caller may override them. Its only child is the Icon.

On touch the button is returned alone. Otherwise it is wrapped in a Tooltip showing the label. The file sets displayName, which forwardRef components need for readable debugging names.

Many molecules in the renderer, such as toolbars, use this component. Button, Tooltip and the media query hook are defined elsewhere.

```mermaid
flowchart LR
A[useMediaQuery hover none] -->|touch| B[Button only]
A -->|pointer| C[Tooltip with Button]
```
