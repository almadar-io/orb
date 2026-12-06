## What this file is for
Lines: 1-62
This file is the barrel of the web renderer's core folder. It holds no logic of its own: every line is an export statement that re-exports a module, so consumers import from one path. It sits at the root of core, next to atoms, hooks, lib, providers, locales and types folders.

The first block re-exports the atoms, the smallest UI building blocks: Avatar, Badge, Box, Button, Card, Checkbox, Dialog, Icon, Image, Input, Select, Stack, Switch, Typography and many more, all with the export star form. The one exception is Input, which uses a named export of the Input value and the InputProps type with the type modifier, so only those two names leak out. A star re-export forwards every public name; a named one narrows the surface.

```mermaid
flowchart LR
A[core index] --> B[atoms]
A --> C[hooks]
A --> D[lib]
A --> E[providers]
```

## Svg atoms and shared types
Lines: 49-62
The svg subfolder atoms such as SvgBranch, SvgConnection, SvgFlow, SvgGrid, SvgMesh and SvgShield are re-exported next, with the svg index and the shared atoms types file. The import paths end in dot js even though the sources are TypeScript, because the project uses ECMAScript module resolution where the emitted extension is written in the source.

## Hooks, lib and providers
Lines: 63-96
The hooks block exports useDialogBehavior, useEventBus, useInfiniteScroll, useMediaQuery, usePrefersReducedMotion, useTapReveal, useTranslate and useVisibleBand. The lib block exports helpers such as animate-changes, atlasSlice, cn, format, iconFamily, navStack, pendingDispatch and traitPresence. The providers block exports the event bus, nav stack, surface, theme and trait scope providers, built in themes and navigation. The locales index closes the list.

```mermaid
flowchart LR
A[hooks] --> D[core index]
B[lib] --> D
C[providers] --> D
E[locales] --> D
```

Everything else in the renderer that needs a core atom, hook or provider imports through this barrel. The modules themselves are defined elsewhere in their own files.
