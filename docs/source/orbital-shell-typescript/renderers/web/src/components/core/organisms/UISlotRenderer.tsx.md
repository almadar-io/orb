## What this file is for
Lines: 1-104

UISlotRenderer is the central component of the web renderer. A trait's render_ui effect writes a pattern into a named slot, and this file turns whatever is in each slot into real React elements. The header names three kinds of slot: layout slots drawn inline (main, sidebar), portal slots drawn through a portal (modal, drawer, toast), and HUD slots that float fixed over the page.

The long import list shows what it depends on. Providers hold slot state (useUISlots), the entity schema, a snapshot of entity bindings and a row-set resolver. The core package supplies types such as EntityRow and RenderItemLambda, plus a pattern registry (getComponentForPattern, getPatternRuntimeDefinition, SELF_OVERLAY_PATTERN_TYPES). Molecules supply Modal, Drawer, Toast and Skeleton. The file begins with a 'use client' directive.

Below the imports are three small helpers. TRAIT_BINDING_RE is a regular expression that matches the string @trait.Name exactly, which is how one trait embeds another. slotPropsOf returns the props object of a slot content, treating a bare string payload as having no props. nodePropsOf uses a WeakMap keyed by a node object to return the same props object for the same node, so React does not see a new value on every render; a WeakMap holds its keys weakly, so entries disappear when the node is garbage collected. propsWithoutType copies an object without its type key.

## Suspense context and registry lookup
Lines: 106-246

SuspenseConfig is an interface with an enabled flag and optional per-slot fallbacks, typed with Partial and Record. A context created with createContext holds it with a default of disabled, and SuspenseConfigProvider is a small function component that supplies it using React.createElement. SLOT_SKELETON_MAP picks a skeleton variant for some slots, and getSlotFallback uses a custom fallback when present, otherwise a Skeleton.

getComponentForPattern asks the core pattern registry for the component name of a pattern type and looks it up in COMPONENT_REGISTRY, the generated table in the sibling file. A comment notes that the core function is typed as returning a string but in fact returns a mapping object, and the code reads the component field, so the code relies on how the function behaves, not on its declared type.

CONTENT_NODE_SLOTS is a Set of prop names (logo, master, detail, hud and so on) that carry pattern descriptors and must be turned into elements. PATTERNS_WITH_CHILDREN is a Set of pattern names known to nest children.

```mermaid
flowchart LR
A[Pattern type] --> B[Core registry]
B --> C[Component name]
C --> D[COMPONENT_REGISTRY]
D --> E[React component]
```

## Slot props, presence and contained portals
Lines: 248-546

SlotPresence and UISlotComponentProps define the slot component's contract. Besides slot, portal and position, it supports compiled mode, where children are passed directly and may be a function receiving the presence, and extra props for the pattern name, source trait, a declared enter animation, an awaiting skeleton, and a fallback with a mode of replace or append. A union type for children allows either nodes or a function from presence to node, and resolveCompiledChildren tells them apart with typeof.

useSlotPresence is a generic hook, generic over T. It uses useRef to keep the last non-null value and the current value, and useReducer as a cheap way to force a re-render. When the slot clears, the hook keeps the last value mounted and reports open as false so a modal or drawer can play its exit animation, and onExited releases the value. A hold flag keeps it open while an action started inside the slot is still running.

renderContainedPortal draws portal slots inline with absolute positioning, which is used for builder previews. A switch on the slot picks a wrapper for modal, dock, drawer, toast, overlay, center, and a default. Self-overlay patterns (those that draw their own backdrop) are rendered bare so two backdrops do not stack. Every wrapper gets an id of the form slot-name so tests and probes can find it.

MaybeTraitScope looks up the owning orbital of the source trait through the schema context. If found it wraps the children in TraitScopeProvider, so that events emitted inside are qualified as UI:Orbital.Trait.EVENT and reach that trait's state machine. If not, it logs a warning when a named trait failed the lookup and renders the children unwrapped. UISlotComponent supplies the slot name and pending-scope contexts, and renders the system slot as screen-reader-only content.

```mermaid
stateDiagram-v2
[*] --> open
open --> closing : slot cleared
closing --> open : slot filled
closing --> released : onExited
```

## Resolving and rendering one slot
Lines: 548-900

UISlotComponentInner wraps ResolvedSlotContent in an ErrorBoundary, so a failed row-set resolution is painted by the boundary for any slot type.

ResolvedSlotContent reads the raw slot content from useUISlots and resolves render binding markers with resolveRenderBindingMarkers, using the live entity snapshot, config, state, i18n and row sets. The result is memoized and keeps the same identity when nothing changed, which keeps downstream memos valid. Two useSlotPresence calls keep modal and drawer content mounted through their exit, one for runtime content and one for compiled children.

The next block decides whether the slot plays a default entry animation, and useSlotEnterRestart replays it when another trait takes the slot. Then comes the compiled branch: a pattern value of clear means dismiss, and it renders the last children through a contained box or CompiledPortal. Otherwise portal slots render contained or through CompiledPortal, and inline slots render a Box with data attributes.

The runtime branch comes after. An empty slot shows the fallback, a skeleton while awaiting a server round trip, or nothing. handleDismiss emits CLOSE and CANCEL with the qualified prefix for modal, drawer and dock slots and then clears the slot; the comment explains that without it the trait would stay in its open state. Portal slots use SlotPortal or the contained version, and inline slots are wrapped in an ErrorBoundary and optionally in Suspense.

## Dock frame and compiled portals
Lines: 886-1101

DockSlotFrame draws the dock slot. On wide screens it is a fixed panel on the inline end that pushes the page: an effect sets a CSS custom property on the document root, or on the preview host when contained, and returns a cleanup function that removes it. On compact screens, reported by useCompactLayout, it becomes a right-hand Drawer. A second effect calls onExited at once when the dock closes on wide screens, since there is no exit animation to wait for.

CompiledPortal is the portal wrapper for compiled children. It keeps the portal root in state, set from an effect by getOrCreatePortalRoot, because the DOM root only exists after mount. Its handleDismiss repeats the qualified CLOSE and CANCEL emission. A switch on the slot builds a wrapper variable of type React.ReactElement for modal, drawer, dock, toast and a default, again skipping the Modal or Drawer shell for self-overlay patterns. The result goes through ThemedPortal into the root.

## Runtime portals and toasts
Lines: 1103-1313

SlotPortal does the same job for runtime content. It wraps the content in MaybeTraitScope and SlotContentRenderer with the presence, then switches on the slot to build the Modal, Drawer, dock frame, toast container, a scrim overlay or a centered box. Overlay and center wrappers use stopPropagation on the inner box so a click inside does not dismiss.

The toast helpers follow. ToastVariantName is a union, and TOAST_VARIANTS is a readonly array of the same values. stringField reads a field with Reflect.get and returns it only when it is a string, so unknown input is narrowed without casts. toastEntry builds a SlotToastEntry, finding the variant with find so that only a valid variant survives. slotToastEntries handles several traits writing to the toast slot at once, which the runtime aggregates into a stack, and gives each child its own toast keyed by index. SlotToasts renders a Toast per entry, and with several entries a dismiss clears only the toast from that source. getToastPosition maps a position name to Tailwind classes.

## Rendering nested children
Lines: 1315-1516

SlotContentRendererProps describes the renderer's input. renderPatternChildren is the recursive walk. It accepts an array, a single descriptor or a string, and normalizes all three to an array; the comment explains that authors may write a single child as an object, and the compiled path accepts both.

For each child, a string matching the trait binding becomes a TraitFrame, which is a read-only lens on another trait's output. Other strings render as text. An element already built is passed through. For descriptor objects it handles two shapes: flat, where props sit beside type, and nested, where they sit under props. The comment records a real bug where reading only the nested form dropped an action payload. A childless stack with no styling is skipped because it would only add dead gap space.

The child becomes a SlotContent with an id, pattern, props, and the inherited source trait and context, and is rendered by SlotContentRenderer with a path string used for drop targeting in the editor. A child carrying its own source trait gets its own MaybeTraitScope. toDrawableNodes flattens a draw host's children into plain drawable descriptors, again accepting flat and nested forms and dropping strings.

```mermaid
flowchart LR
A[renderPatternChildren] --> B[SlotContentRenderer]
B --> C[renderPatternProps]
B --> A
B --> D[Pattern component]
```

## Pattern configs and trait references
Lines: 1518-1700

isPatternConfig is a type guard. It rules out null, non-objects, arrays, React elements, dates and functions, and then requires a string type field that names a registered pattern, checked through the static core registry. The long comment records two bugs this avoids: plain data objects with a type field, such as a game tile, being mistaken for patterns, and descriptor arrays reaching React unrendered.

PatternDate formats a Date with Intl.DateTimeFormat in the app's locale. renderPatternValue is exported for compiled code: it converts any slot prop value to a React node by branching on its type, and sends pattern objects and arrays through the same machinery the interpreted path uses, so both paths agree.

isPlainConfigObject checks the prototype to tell config data from elements and class instances. traitRefPresenceCache is another WeakMap that remembers whether a subtree contains any @trait string, and subtreeHasTraitRef scans an object or array for one, skipping evaluator output and render binding markers. substituteTraitRefsDeep walks a value and replaces each matching string with a TraitFrame, returning the same value when no reference exists so identities stay stable.

## Rendering named props
Lines: 1700-1800

renderPatternProps is exported. It loops over the props and treats each kind differently. The children key is left alone. Props the schema marks as an s-expression or an event payload are kept as data. A pattern config value becomes a SlotContentRenderer element. An array is the complex case: the schema is consulted for item fields typed node, which hold patterns inside plain data items such as tabs content, and for payload fields that stay as data. A clean array with no patterns and no trait references is returned as it is to keep its identity. Otherwise each item is mapped, with data arrays declared as object exempt from being read as patterns, since an item's type may be a field's input type. Everything else goes through substituteTraitRefsDeep.

## SlotContentRenderer: binding and component lookup
Lines: 1801-1925

SlotContentRenderer is the function that renders one pattern. It first resolves binding markers against the live entity snapshot of the source trait, taking the trait from the content or from the ambient scope when the content has none. The result is memoized on its inputs.

A guard handles a stale string entity: where the pattern's schema does not declare entity as a string, a string entity in development throws an Error that points the author to the fix, while production renders nothing. The component also looks up the owning orbital through the schema context for data attributes, finds the PatternComponent from the registry, and handles a bare @trait.X payload by returning a TraitFrame. Next it works out whether the pattern has children, as a single descriptor or an array.

## Preparing props
Lines: 1926-2096

A draw host is a pattern that paints its children as drawable descriptors, and the registry says so through isDrawHostPattern. Such a pattern skips renderPatternChildren unless its children are trait references.

The code then separates the children from the other props and keeps a function-valued children as a render prop. For each node-slot key it routes descriptors through renderPatternChildren, including a typeless wrapper holding a children array. renderPatternProps handles the rest.

Three schema-driven conversions follow. A callback prop given as an event name string is wrapped by wrapCallbackForEvent into a function that emits UI:EVENT with an object payload. A date-typed prop given as a string or number becomes a Date, and a required date with no value becomes today. For a draw host, children become the drawables prop. If entity rows exist but no fields or columns were given, fields are derived from the first row's keys.

## Mismatch check, final render and fallback
Lines: 2097-2206

propTypeMismatches compares the final props to the schema. If any prop has a shape no declared type accepts, the component logs an error and returns a dashed error Box that names each prop and test ids, rather than throwing. An enter animation is turned into a class and its props are deleted so they never reach the component.

The final return wraps the component in a Box with many data attributes for orbital, trait, slot, transition, state, entity and path, which tools and tests read. It provides FieldPaintContext. Self-overlay patterns get isOpen and onExited from the presence; otherwise the component is rendered with children when there are rendered children, and without the children prop when there are none, so a render prop in the spread is not overwritten by undefined. When no component is registered, a placeholder box shows the unknown pattern name and its source trait.

## The UISlotRenderer component and exports
Lines: 2208-2361

UISlotRendererProps lists includeHud, hudMode, includeFloating, className, suspense, pageKey and main. UISlotRenderer turns the suspense prop into a config object, then lays out the slots: sidebar and main in a row on large screens, with main wrapped in PageTransition when a pageKey is given, then portal slots for dock, modal, drawer, overlay, center and toast. Optional HUD top and bottom slots use absolute positioning when hudMode is inline and fixed otherwise, and the floating slot is either a draggable panel or a portal.

The result is optionally wrapped in SuspenseConfigProvider and, in inline mode, in a SlotContainedContext provider set to true, so child components know they are inside a preview box. The file ends by exporting UISlotComponent, SlotContentRenderer and SlotContainedContext.

How the crate uses it: this is the component the renderer places in a page to show a program's UI. It relies on the generated component registry for lookup and on the providers for slot state, and it is the place where the runtime path and the compiled path are kept in agreement.
