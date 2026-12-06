## What this file is for
Lines: 1-59
This module collects small controls for the map editor used in Storybook: a collapsible section, slider, select, checkbox, text input, status bar, terrain palette and toolbar. The header says they are composed from the core atoms Box, VStack, HStack, Typography, Button and Badge, and are Storybook editor controls, not Orbital templates. They use native HTML inputs wrapped in Box.

It imports React, the Asset type from core, the layout atoms, two icons from lucide-react, GameIcon, and the translation and locale hooks. EditorMode is a union of five strings: select, paint, unit, feature and erase. MODE_LABEL_KEYS is a Record from each mode to a translation key; typing the key as Record of EditorMode means the compiler requires every mode to have a label. TERRAIN_COLORS maps terrain names to hex colors, and FEATURE_TYPES is an as const tuple of feature names.

## CollapsibleSection
Lines: 60-101
CollapsibleSectionProps has a title, an expanded flag, an onToggle callback, children typed React.ReactNode, an optional asset manifest with a ui record of Asset values, and a class name. The function component renders a ghost Button holding a GameIcon and a label, and renders the children in a padded Box only when expanded. The icon is a chevron chosen by the flag, with an asset url override from the manifest. The displayName assignment after the function gives the component a name in developer tools. Component props are an interface, and the component is a plain function returning JSX.

## Form controls
Lines: 102-231
EditorSlider renders a native range input. Its onChange parses the string value with parseFloat and passes a number to the callback. The value display uses Intl.NumberFormat with the locale from useFormatLocale, with one decimal when the step is below one. EditorSelect maps its options array to option elements, using the value as the React key. EditorCheckbox and EditorTextInput are controlled inputs: the value comes from props and each change calls back. All four share a label column in an HStack, which keeps the editor rows aligned.

```mermaid
flowchart LR
A[HStack row] --> B[Typography label]
A --> C[native input]
C -->|onChange| D[callback prop]
```

## StatusBar, palette and toolbar
Lines: 232-335
StatusBarProps holds the hovered tile or null, the mode and optional grid size and counts. StatusBar translates the mode label and interpolates values into messages with t and a params object, showing an em dash when no tile is hovered. Optional parts render only when defined, using the and operator in JSX. TerrainPalette renders one colored Box per terrain, highlights the selected one, and falls back to a theme variable when a terrain has no color. EditorToolbar maps a local array of modes to Buttons, primary for the active one and ghost for the rest.

The Storybook map editor stories and the game editor components, defined elsewhere, import these controls.
