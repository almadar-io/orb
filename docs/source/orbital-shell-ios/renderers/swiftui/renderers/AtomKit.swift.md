## What this file is for
Lines: 1-176
AtomKit.swift is the toolbox that every atom renderer in the iOS shell leans on. It imports Combine, Foundation, SwiftUI and UIKit. The atoms, such as button, card and badge, call static helpers from here for fonts, spacing, colors, shapes, borders, shadows, ids and prop reading, so the look of a control comes from the theme and never from literals in the atom.

The file opens with environment plumbing. An EnvironmentKey is a SwiftUI protocol with a defaultValue, and an extension on EnvironmentValues exposes each key as a property with a getter and a setter. Keys defined here are almadarWindowWidth, almadarInFlexRow, almadarPageHeight and almadarGameOverlay. The window width default reads the screen width from the connected UIWindowScene objects, which is what the web's media queries test.

Two Layout types follow. AtomRowBound reports at most the width it is offered, so children that do not shrink overflow instead of widening every ancestor, as a CSS flex row does. AlmadarPageBound turns an unbounded height proposal into the page height, so a scrolling child of a scrolling page stops at the viewport. The Layout protocol requires sizeThatFits and placeSubviews. A private ViewModifier, an extension method almadarPageBounded and AlmadarBoundedScrollView wrap this for use.

The code accepts a className string and applies a small part of Tailwind style utilities. The private constants almadarClassBreakpoints and almadarDisplayValues list the breakpoint prefixes and the display tokens. The generic function almadarClassResolve works mobile first: it applies tokens without a colon, then those for each breakpoint the width reaches, in ascending order. The caller passes a closure that maps a token to a value or nil. The generic parameter T lets one resolver return a Bool for visibility and another type for something else.

Three functions use it: almadarClassVisible handles hidden and the display values, almadarClassNoShrink handles shrink-0, and almadarClassNoWrap handles whitespace-nowrap. The view AlmadarClassGate paints its content only when the class says it is visible at the current width, and sets fixed size and line limit from the other two. CorePatternRegistry wraps every renderer in this gate. The struct AtomTone, with background, foreground, border and raised, is declared at the end of this part.

```mermaid
flowchart LR
A[className] --> B[almadarClassResolve]
B --> C[Visible]
B --> D[NoShrink]
B --> E[NoWrap]
C --> F[AlmadarClassGate]
```

## The AtomKit namespace
Lines: 178-444
AtomKit is an enum with no cases, used as a namespace of static functions. It holds event names such as NAVIGATE and SIGN_OUT, a clear color made by a zero opacity background, and noShadow. The function cssColor accepts a CSS variable like var(--color-primary), a hex, rgb or hsl string, or a tone name.

The theme lookups are all switch statements over short tokens. entry reads a type scale entry, weight maps names to Font.Weight, font builds a font from the theme's body or mono family through AlmadarThemeParse, space, iconSize and radius map size tokens to theme values, and tone, typographyColor, statusColor and buttonTone map names to colors. buttonTone returns an AtomTone for each variant and pressed state.

The value helpers read AnyCodable props. scalar turns strings, numbers and bools into text, nodes returns children as an array, text, assetURL, strings and options read common shapes, and initials builds avatar letters. busId, gestureId and controlId build verification ids, returning an empty string for local events. formatted formats numbers, currency, percent, dates and times with NumberFormatter and the ISO8601DateFormatter.

```mermaid
flowchart LR
A[AtomKit] --> B[theme lookups]
A --> C[prop readers]
A --> D[verification ids]
A --> E[formatted]
```

## View modifiers and the shape
Lines: 446-596
An extension on View adds modifiers. gestureContainer, atomId and atomAction attach a verification id only when it is not empty, using a ViewBuilder with an if that returns self. atomShadow stacks shadow layers with reduce over AnyView. atomFieldBox gives text fields padding, background, clip, border and optional elevation.

AtomRole is an enum with container, pill and interactive. AtomShape conforms to InsettableShape, so borders can be drawn inside the edge. Its path function chooses by the theme's CornerShape: round and squircle use RoundedRectangle, others build a path by hand with addCorner. The corner cases are bevel, notch, scoop, which is a Bezier curve using a kappa constant, and superellipse, which samples cornerSteps points on a power curve. An extension of AtomKit supplies corner, roleRadius, borderStyle, shape, backdropMaterial, headingFont and headingText, which applies the theme's heading transform, tracking and style.

```mermaid
classDiagram
InsettableShape <|-- AtomShape
AtomShape --> AtomRole : by role
AtomShape --> CornerShape : corner
```

## Borders, shadows and button style
Lines: 598-769
AtomBorder draws a border for each BorderLineStyle. Solid strokes inside the shape. Dashed and dotted use StrokeStyle dash arrays. Double, groove and ridge stack two strokes. Inset and outset use a LinearGradient with hard stops built by split. AtomShadowLayers draws each shadow, including inset ones, using the helper atomReverseMask, which cuts a shape out of a rectangle with the destinationOut blend mode.

More modifiers follow: atomClip, atomBackdrop, atomSurfaceImage, atomBorder, atomElevation and atomTextShadow. AtomChildren renders a prop's nodes with RenderChild. AtomButtonStyle conforms to ButtonStyle and builds the button's look from buttonTone, the size, the pressed state and an environment tint.

## Fields and text entry
Lines: 771-922
AtomFieldFrame is a generic view over Content: View. It shows a label with a required star, the content, and either an error or a helper text. Its init takes a ViewBuilder closure and calls it once.

AtomTextEntry is the shared text input for input and textarea. It keeps text and echoes as State and a FocusState. The Binding setter stores the value, remembers it in echoes, and sends the change event with the value payload. The echoes set lets onChange of the incoming prop tell an echo of its own edit, which is skipped, from a real outside change, which replaces the text. That avoids clobbering what the user is typing. The entry function picks a vertical TextField, a SecureField for passwords, or a TextField with keyboard and capitalization chosen from the input type. The submit function sends numbers as doubles after a trim and parse check.

```mermaid
sequenceDiagram
participant User
participant Entry as AtomTextEntry
participant Host as onEvent
User->>Entry: type
Entry->>Host: change with value
Host-->>Entry: same value echoed
Entry->>Entry: skip echo
```

## Row, field and route helpers
Lines: 924-1143
A second AtomKit extension holds helpers for lists and tables. child builds a prop dictionary that carries the owner's sourceTrait. normalizedField and fieldDefs read field definitions given as strings or dictionaries. rows, cell, blank, relationLabel, display and fieldText read and show cell values, following dotted paths with a loop. badgeVariant, rowKey and rowPayload support rows.

sortedRows sorts with a nested comparison function: empty values last, numbers numerically, else localizedStandardCompare, with the original offset as a stable tie breaker. grouped buckets rows by a field, keeping first seen order. errorText, saysNothingWhenEmpty, emptyProps and skeletonProps build the props for empty and loading states.

navigate, isAbsoluteHref, actionable, expand, route and actionProps turn an action definition into a button's props. expand replaces double brace placeholders using NSRegularExpression, working from the last match backwards so ranges stay valid. route returns the NAVIGATE event with a url when navigatesTo is set, otherwise the declared event with a row payload.

## Small builders and field views
Lines: 1145-1265
The functions typo, icon and badge build props and call TypographyRenderer, IconRenderer and BadgeRenderer, returning AnyView. They let other renderers compose atoms in code.

AtomFieldBadges, AtomFieldMeta and AtomFieldProgress are views that show chosen fields of a row as badges, metadata lines or progress bars. AtomFieldMeta uses AtomFlowLayout, defined elsewhere. AtomMonoText shows selectable monospaced text.

```mermaid
flowchart LR
A[AtomKit typo] --> B[TypographyRenderer]
C[AtomKit icon] --> D[IconRenderer]
E[AtomKit badge] --> F[BadgeRenderer]
```

## Diff and agent activity
Lines: 1267-1527
AtomDiffLine holds one line of a diff. lineDiff computes a line diff with a longest common subsequence table, filled backwards with stride loops, then walks both lists to emit unchanged, removed and added lines. agentFacts scans a list of agent activities and marks which orbital starts are settled and how many orbitals were ready at each done entry, using a dictionary of open indexes.

AtomAgentRow renders one activity. It chooses between an llm view, a chat bubble and a generic row. The describe function is a long switch on the activity type returning a tuple of icon, color, text, details and raw text for tool calls, results, files, errors, plans and schema changes. The change and glyph helpers map change kinds to readable text and icon names. This is the view behind the agent activity feed pattern.

## Actions, grid and ratio layouts
Lines: 1529-1659
AtomRowActions shows inline action buttons and an overflow Menu. Both use ButtonRenderer with props from actionProps. The static split function keeps only actionable actions and divides them at an inline limit.

AtomGridLayout and AtomRatioLayout are custom Layout types. The grid computes a column count from a minimum width, a maximum, a fixed count or breakpoints, measures each row's tallest cell and places subviews by row and column. The ratio layout splits the width by weights, aligns cells vertically and can stretch them. Both implement sizeThatFits and placeSubviews with Void caches.

```mermaid
classDiagram
Layout <|-- AtomGridLayout
Layout <|-- AtomRatioLayout
Layout <|-- AtomRowBound
```

## Slots, markdown blocks and the parser
Lines: 1661-1810
AtomSlot renders a prop that may be text, a list of nodes or one node. atomSurface adds card padding, background and border. AtomMarkdownBlock is a struct with a nested Kind enum for heading, paragraph, code, quote, list, rule, table and image, and an init with default values.

The enum AtomMarkdown is a small hand-written parser. matches tests a regular expression, cells splits table rows, stripListMarker removes a bullet, and parse walks the lines with an index in a while loop. A local function flush closes the current paragraph. Each branch handles a fenced code block, heading, rule, image, quote, table or list, and anything else extends the paragraph.

## Inline text, shapes and links
Lines: 1812-1950
AtomInlineText builds an AttributedString from inline markdown. For each annotation it finds the text range, gives it a tinted background and sets a link with an almadar-annotation scheme. An OpenURLAction in the environment catches that scheme and calls onAnnotation, otherwise the system handles the link. This turns highlights into taps without custom hit testing.

AtomStarShape and AtomPieShape are Shape types, the star by alternating outer and inner radii around ten points and the pie by arcs with an optional hole. linkProps builds link props from navigate. sexpr prints a value as an s-expression. AtomRowTemplate.bind walks a node and expands placeholders with the row's values. AtomRowFields lists a row's non-empty values.

## Dates, HTML and content segments
Lines: 1951-2172
parseDate tries fractional ISO, plain ISO and a day format. plainHTML strips tags and decodes entities. node builds typed nodes, and tailwindSize maps size tokens such as w-16 to AlmadarSizes constants.

contentSegments splits text on question and answer tags into quiz segments, and markdownSegments splits on code fences, both with NSRegularExpression and NSString ranges. AtomContentSegment holds each part.

AtomFx is a namespace for effects. hash01 is a seeded FNV style hash, so the same seed always gives the same random numbers. confetti builds particles from it, color maps a palette index to a theme color, and bezier solves a cubic Bezier curve by 24 steps of bisection. easeOut, easeInOut and segment build on it. AtomConfettiBurst draws each particle from the elapsed time.

```mermaid
flowchart LR
A[seed string] --> B[hash01]
B --> C[confetti]
C --> D[AtomConfettiBurst]
```

## Surface images
Lines: 2174-2525
This part paints CSS style gradients from the theme's card image. ink and AtomMonoRuns build text runs. An environment key atomButtonTint carries a tint.

The types SurfaceLength, SurfaceStop, SurfaceDirection, SurfaceRadialExtent and SurfaceLayer are enums and structs that model a parsed gradient. SurfaceStop.resolve fills in missing stop positions by linear interpolation. SurfaceImageLayers paints them in a Canvas with linear and radial gradients, squashing the context for ellipses.

The AtomKit extension parses the CSS text. surfaceLayers splits on top level commas, and surfaceLayer reads linear-gradient and radial-gradient with direction, shape, size, position and stops. Anything it cannot read is skipped through skipLayer, which logs a warning. The comment on surfaceColor says it returns nil rather than a substitute color. The function mermaid asks the Rust renderer whether it can draw a diagram and returns nil otherwise.

```mermaid
flowchart LR
A[css text] --> B[surfaceLayers]
B --> C[SurfaceLayer]
C --> D[SurfaceImageLayers]
```

## The trait state viewer
Lines: 2527-2762
TraitStateViewerView draws a trait's states and transitions from the trait prop. Computed properties read states, the current state, transitions and the outgoing ones. A shell function wraps content in a card. stateStyle maps state names to a glyph and fill color.

The body switches on the variant: linear shows a row of steps marked done, current or pending, compact shows the header and the available actions, and full shows every state as a node, optionally tappable through onStateClick with a state payload, plus a transitions list and the ones available now. It uses AtomFlowLayout, defined elsewhere.

## Motion
Lines: 2764-2897
AlmadarMotionShape reads the theme's resolved motion from the kernel snapshot as plain numbers, so no CSS is parsed here. Its functions return the start shape for fade, rise, scale and slide. AlmadarEnterTiming picks a duration and easing curve for each surface kind.

AlmadarEnterModifier is a ViewModifier that animates a view from a shape to rest on appearance and again when a replay key changes, mirrors horizontal movement in right to left layouts, and does nothing under reduced motion. AlmadarNodeEnter, AlmadarSurfaceEnter and AlmadarSlotEnter wrap it for a node's enter and delay props, a surface's enter shape and a slot's default entry. CorePatternRegistry uses AlmadarNodeEnter.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Entered : onAppear
Entered --> Hidden : replayKey changes
```

## Focus, bus, keys and marquee
Lines: 2899-3047
An environment key carries a focus token so a host can focus a text field. AlmadarBus is a final class with a shared instance and a Combine PassthroughSubject. A renderer that listens to an emitted event subscribes by name, and the app's effect handler posts each emit.

The AtomKit extension maps keys to DOM values. keyChord joins modifiers in a fixed order, domKey maps a KeyPress with an availability check for iOS 17, and domCode builds Key and Digit codes.

AlmadarMarquee scrolls its content. When motion is reduced or speed is zero it stands still. Otherwise it measures one copy of the content with onGeometryChange, hides it, and draws one or two copies in a TimelineView offset by elapsed time. The offset function handles direction, loop and right to left reading with remainder arithmetic. AlmadarMarqueeClip clips and fades the edges with a gradient mask. BoxAtomView in box.swift uses it.
