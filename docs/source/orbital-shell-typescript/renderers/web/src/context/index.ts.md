## What this file is for
Lines: 1-16
This file is the context barrel of the web renderer. It has no logic: it re-exports names from the providers folder and a theme tokens module so clients can import all contexts from one place. The only comment is a one-line header, Context barrel export.

The first group re-exports the UI slot system from providers/UISlotContext. The names are UISlotProvider, the hooks useUISlots, useSlotContent and useSlotHasContent, and UISlotContext, plus the types UISlotManager, UISlot, SlotContent, SlotRenderConfig and SlotChangeCallback. The type modifier on a name in an export list marks it type only, so it vanishes after compilation. The slot system, defined elsewhere, is where render-ui output lands in named slots.

```mermaid
flowchart LR
A[context index] --> B[UISlotContext]
A --> C[themeTokens]
A --> D[OrbitalThemeProvider]
A --> E[UserContext]
A --> F[3 more modules]
```

## Theme exports
Lines: 21-32
Next come themeTokensToCssVars, resolveThemeForRuntime and the type ThemeMode from lib/themeTokens, which turn theme data into CSS variables. OrbitalThemeProvider and its props type come from the providers folder, as do DesignThemeProvider and the hook useDesignTheme. Two blank groups of lines in the file suggest that other exports were removed.

## Page path, user and class compiler
Lines: 34-60
CurrentPagePathProvider, its context, the hook useCurrentPagePath and the props type are re-exported from providers/CurrentPagePathContext. The user group exports UserProvider, UserContext and the hooks useUser, useHasRole, useHasPermission and useUserForEvaluation, a constant ANONYMOUS_USER and three types, from providers/UserContext. The last group exports ArbitraryClassCompilerProvider, the hook useArbitraryClassStyles, a style element id constant and two types from providers/ArbitraryClassCompiler.

```mermaid
classDiagram
UISlotContext <|-- UISlotProvider
UISlotContext --> UISlot : slots
UserContext <|-- UserProvider
```

## How the crate uses it
Lines: 60-60
The barrel keeps client code from depending on the layout of the providers folder. The code that defines each provider is elsewhere, and this file does not show who imports the barrel.
