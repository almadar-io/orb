## What this file is for
Lines: 1-30

OrbitalProvider is the single wrapper that gives an Orbital application every context it needs, for both the Builder preview and a compiled shell. The header lists the three things it combines: theme and color mode, a page-scoped event bus, and selected-entity tracking. It also notes that entity data flows through props, not context, and that an older FetchedDataProvider is gone.

The imports pull ThemeProvider, EventBusProvider and their types from the core module, and SelectionProvider, VerificationProvider, EditorFocusProvider and SuspenseConfigProvider from sibling files. EntityRow comes from the core package as a type only.

## The props interface
Lines: 32-79

OrbitalProviderProps groups its optional fields by purpose. Theme options are themes, defaultTheme, defaultMode with a union type of light, dark or system, targetRef for a scoped theme, and skipTheme for use inside a shadow DOM. debug turns on logging for the providers. initialData is marked deprecated with a JSDoc tag and kept only for compatibility. suspense opts in to a mode where each slot is wrapped in an error boundary and Suspense with skeleton fallbacks. verification records lifecycle events on a window object for automation. isolated keeps the event bus local so a studio preview does not take over the host's global bus.

Optional properties with a question mark and literal union types let one interface describe many setups without separate component types.

## The component
Lines: 81-176

The long comment block is a usage example. OrbitalProvider destructures props and gives defaults: defaultTheme wireframe, defaultMode system, skipTheme false, debug false, suspense false, isolated false.

A useMemo builds the SuspenseConfig object from the suspense flag, so child providers get a stable reference. The inner tree nests EventBusProvider, VerificationProvider, SelectionProvider, SuspenseConfigProvider and EditorFocusProvider around the children, in that order from outside to inside. Nesting providers means inner components can read every outer context.

If skipTheme is true the function returns that inner tree. Otherwise it wraps it in ThemeProvider with the theme props. Early return is plain control flow, and both branches produce a React element.

```mermaid
flowchart LR
A[ThemeProvider] --> B[EventBusProvider]
B --> C[VerificationProvider]
C --> D[SelectionProvider]
D --> E[SuspenseConfigProvider]
E --> F[EditorFocusProvider]
```

## Re-exports and use in the crate
Lines: 178-188

The file sets a displayName and then re-exports SelectionProvider, UserProvider with useUser from UserContext, and EditorFocusProvider with useEditorFocus and the EditorFocus type. A re-export with export from lets an app import everything it needs from one module. Applications and previews wrap their roots with OrbitalProvider, and the providers it nests are defined in other files.
