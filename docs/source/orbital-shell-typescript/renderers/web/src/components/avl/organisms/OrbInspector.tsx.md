## What this file is for
Lines: 1-103
OrbInspector.tsx is a React component file in the web renderer of the TypeScript shell. It lives under components/avl/organisms, the layer where the AVL (the visual language for drawing orbitals) builds larger widgets out of atoms and molecules. The inspector is the side panel that shows details about whatever the user selected on the FlowCanvas: an orbital header, a pattern element, or a transition node.

The file starts with 'use client', a directive for bundlers that marks the module as client-side code. The import block pulls types from @almadar/core (Effect, Entity, OrbitalSchema, PatternNode, Trait and others) with import type, which erases them at build time, and runtime values such as EFFECT_OPERATORS and FieldTagSchema. It also imports core UI primitives (Box, Button, Typography, Input, Select, Icon) and AVL atoms such as AvlState and AvlGuard that draw small SVG symbols.

A module-level logger comes from createLogger with the channel name almadar:ui:inspector. Three small pure functions follow: formatExpression turns an Expression into text by recursing over arrays, effectSummary returns its argument, and findEntity and findTraits read the schema for one orbital. findEntity returns a union with null, so callers must handle a missing orbital, which is how TypeScript models absence. FIELD_TYPE_OPTIONS and EFFECT_TYPE_OPTIONS are built by mapping the canonical lists in core, so the dropdowns can never drift from the language.

```mermaid
flowchart LR
A[OrbInspector] --> B[findEntity]
A --> C[findTraits]
A --> D[AddEffectButton]
A --> E[OrbPatternTree]
A --> F[StylesTab]
```

## The props and the component state
Lines: 104-211
OrbInspectorProps is an exported interface. Only node and schema and onClose are required; the rest are optional with a question mark. userType is a string literal union of builder, designer and architect, which TypeScript treats as a closed set of values. The doc comments explain that this persona controls which tabs and sections appear. selectedPattern lets a caller outside FlowCanvas pass the in-node selection directly, because the React context only reaches descendants of the canvas.

propAccessText is a function that takes a refused access result, typed with Exclude to remove the editable variant from a union, and returns a translated message. This is a discriminated union used with if checks on the reason field.

The component itself starts at OrbInspector. It reads PatternSelectionContext with useContext, then prefers the prop over the context, taking care that undefined means fall back but null means no selection. Local state comes from useState hooks: activeTab, showMoreProps, and a shownFor key. The pattern of comparing shownFor to a computed key during render and calling setState resets showMoreProps whenever the selection changes, without needing an effect. useCallback keeps handleTabChange stable between renders, and useMemo caches the pattern definition, entity, transition and trait list so they are only recomputed when their inputs change.

Several booleans decide which sections show. showEntityFields requires the architect persona, showServiceMode requires editable and a Services layer, and showTraits requires an orbital level selection. shownTab falls back to design when the inspector tab would be empty.

## Resolving the selection and emitting edits
Lines: 213-353
The long comment explains that pattern configs arrive in a flat shape or a nested props shape, and that resolvePatternConfig, imported from the lib folder, unwraps both. The element focus carries orbital, trait, transition and slot, and the component falls back to the node values when no focus exists. ElementEditAccessContext supplies a resolver that says whether a prop is editable, bound or fixed; propAccess wraps it in useCallback and defaults to editable.

orbCode builds the JSON shown in the Code tab. It narrows with typeof checks and returns the transition, then the trait state machine, then the whole orbital.

Edits never mutate the schema here. handlePropChange and handleTokenChange emit UI:PROP_CHANGE on the event bus, with scope local or global plus a selection object built using conditional spreads, an idiom that adds a key only when its value exists. The other handlers emit UI:ADD_FIELD, UI:UPDATE_FIELD, UI:REMOVE_FIELD, UI:GUARD_CHANGE, UI:ADD_EFFECT and UI:REMOVE_EFFECT. The line void onSchemaChange marks the callback as intentionally unused, since editing flows through the bus and a host listens for it.

```mermaid
sequenceDiagram
participant U as User
participant I as OrbInspector
participant B as EventBus
participant H as Host
U->>I: edit a prop
I->>I: check propAccess
I->>B: emit UI:PROP_CHANGE
B->>H: apply to schema
```

## Prop rows and the header
Lines: 355-460
The inspector splits pattern props into ones the element already sets and the rest, which wait behind a More button. Props that are call site knobs are filtered out with a Set built from knobKeys, because they are edited under Settings instead. renderPropRow is a closure defined inside the component, so it captures patternConfig, editable and handlePropChange. It computes the explicit value, the default and a display string, logs the row through a lazy debug callback, and renders either a refusal message, an Input that commits on blur, or read-only text.

The returned tree begins with a header showing the pattern type or the transition event or the orbital name, and a close button. The tab bar maps over a const tuple with as const, then filters out code for non-architects and inspector when it has no content. Labels come from the translate hook t with keys such as orbInspector.tab.design.

## The tab bodies
Lines: 461-770
The scrollable area chooses one body by chained conditional expressions. The Code tab renders a CodeBlock, editable for architects, which emits UI:CODE_CHANGE. The Design tab shows the prop rows, an optional Settings section built from KnobSettingRow, the StylesTab, and for architects a render-ui source dump. The Prototype tab draws an inline SVG with two AvlState boxes and an arrow marker, then the trigger event, an architect-only guard input and an effect list with remove buttons. The Inspector tab shows entity fields with editable name, type Select and remove button, a service mode toggle between standalone and embedded, and a trait list.

JSX conditional rendering uses the && operator to skip a section when its condition is false. Keys on list items let React match elements between renders.

## Helper components at the end of the first part
Lines: 772-900
AddEffectButton is its own function component with a local open state. It lists every effect operator and calls onAdd through pressableProps, a helper that spreads accessibility and click handlers onto a Box. OrbPatternTree is a recursive component: it destructures type, children and the remaining props from a PatternNode, shows at most five props using slice, and recurses into children with increasing depth for indentation. Setting displayName on OrbInspector helps debugging tools. The file then declares PHASE_2_TOKEN_FALLBACK, a Record from pattern type to the CSS variables it consumes, noted in its comment as a stopgap until core carries a real token contract. StylesTab begins right after, with its props interface.

```mermaid
flowchart LR
A[OrbPatternTree] --> B[OrbPatternTree]
C[AddEffectButton] --> D[EFFECT_TYPE_OPTIONS]
E[StylesTab] --> F[PHASE_2_TOKEN_FALLBACK]
```

## StylesTab and the token editor
Lines: 901-1090
StylesTab returns early with a hint when no pattern is selected, an early return that keeps the main path flat. It reads the variant and size enum values from the pattern definition schema using optional chaining, and renders each value as a pill. When editable, a pill is a button that calls onPropChange; the Box component takes an as prop to switch between button and div. The active pill is decided by comparing against the current config or the default.

It shows AppearanceSection when the element is editable and not from the design system schema, and TokenEditorSection when the selection comes from the synthesized __design_system__ schema. TokenEditorSection walks TOKEN_GROUPS, a readonly array of group and label key pairs, and renders a TokenRow per entry, each an Input that calls onTokenChange on every change. A small colour swatch appears for the colors group.

## Appearance editing, local versus global
Lines: 1092-1190
InspectorTokenRef is an exported interface naming a token group and key; the host later calls setToken with it. EditScope is a union of local and global. Constant tables COLOR_ROWS, SIZE_ROWS, LIMIT_ROWS and CONSTRAINTS drive the rows so the markup stays declarative. CONSTRAINT_LABELS is an as const object, which makes its keys and values literal types so CONSTRAINT_LABELS[axis][c] type checks.

classesOf returns the className split into words, or null when className is a binding expression rather than a string. classFor finds an unprefixed class by prefix. AppearanceSection keeps scope, custom text and a refused flag in state, and returns a notice if classes is null. setClass joins existing classes with a new one through cn, the class name merger. globalEditor is a closure that maps a class to its theme token through tokenOfDesignClass and shows an Input bound to the token value, or a message when the class is not backed by the theme.

```mermaid
stateDiagram-v2
[*] --> Local
Local --> Global : choose global
Global --> Local : choose local
Local --> Local : edit class
Global --> Global : edit token
```

## The appearance rows
Lines: 1191-1431
The scope switch is a pair of Buttons with aria-pressed. Color rows show a swatch per design color token in local scope. Radius rows use buttons per token. Width and height use Select with hug, fill or a spacing step, written through withSizing. Min and max limits use withSizeLimit. The position block is an immediately invoked function expression that creates a local write helper; the Switch toggles absolute positioning, and constraint Selects use axisPositionFrom with the measured offsetInParent, so pinning is disabled until a measurement exists. A custom input accepts one arbitrary value class on Enter only when isArbitraryClass says it is valid, otherwise it shows an error. Gap and padding rows map over a const tuple and write through withSpacing.

The helpers from lib/design-classes, such as sizingOf and withPosition, are defined elsewhere; this file only calls them.

## How the rest of the crate uses it
Lines: 1431-1431
OrbInspector and the InspectorTokenRef type are exported for the AVL organisms index and for hosts. FlowCanvas can render it as its built-in inspector or hand selection to an external instance through selectedPattern. The builder page listens for the events it emits, such as UI:PROP_CHANGE, and applies them to the schema or theme. How that dispatch works is defined elsewhere.
