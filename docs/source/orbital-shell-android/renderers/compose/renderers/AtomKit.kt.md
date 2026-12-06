## What this file is for
Lines: 1-123
AtomKit.kt is the shared toolbox of the Android Compose renderers. It lives in the package generated.patterns.core, next to the per-pattern renderer files, and every renderer calls into it instead of repeating the same theme lookups, JSON reading and layout tricks. The long import list reflects how much it does: Compose layout, Material 3, canvas drawing, drag and drop, semantics, Coil image loading and kotlinx serialization JSON.

Nearly every declaration is marked internal, which in Kotlin means visible inside the same module but not outside it. That is how the file keeps a large helper surface private to the renderer module without a separate package per helper.

The file is also a twin of a Swift file. Comments name the Swift kit AtomKit.sexpr and IconMap.swift, so the same helpers exist on iOS and the two hosts are meant to agree.

## Images, tones and spacing tokens
Lines: 124-334
The first block sets up image loading. AlmadarSvgDecoderFactory implements the Coil Decoder.Factory interface and only accepts a source whose mime type is image/svg+xml. AlmadarDataUriFetcher implements Coil's Fetcher so a data: URI is decoded in memory. AlmadarImages is a Kotlin object, which is a singleton, and its loader function is marked Synchronized so the lazily built ImageLoader is created once per process. The rememberAlmadarImageLoader composable hands that loader to any atom that shows an image.

Next come theme lookups. almadarTone maps a variant name such as success, warning or danger onto a pair of colors from LocalAlmadarTheme, a composition local. A composition local is Compose's way of passing a value down the tree without threading it through every function. almadarSpace and almadarSpaceFor turn token names such as xs or lg into Dp values, and almadarType reads a text style from the type scale. almadarFieldColors builds the Material text field colors from the palette.

A group of Modifier extension functions follows. almadarLabel, almadarStatus and almadarLandmark add accessibility semantics: a content description, a polite live region, and a traversal group. almadarActionId, almadarGestureId and almadarFieldId produce verification ids, and they return an empty string when the event is empty or the node is marked local, so local-only controls never become dispatchable test targets.

almadarClassVisibleAt reads a CSS style class string and decides whether a node shows at a given width, applying the unprefixed hidden or display token first and then each breakpoint prefix in ascending order. It is a small example of a local function and of mobile-first rules ported from the web.

```mermaid
flowchart LR
A[Theme locals] --> B[almadarTone]
A --> C[almadarSpace]
A --> D[almadarType]
B --> E[Atom renderers]
C --> E
D --> E
```

## Wrapper composables and record fields
Lines: 335-792
AlmadarIcon renders a Material vector resolved by IconMap from a Lucide-style kebab-case name. almadarJson builds a JsonObject from pairs and uses a when expression over the value type, silently skipping empty strings and unknown types. The next composables, AlmadarText, AlmadarGlyph, AlmadarButton, AlmadarLocalButton, AlmadarFab, AlmadarBadge, AlmadarDivider, AlmadarSpinner, AlmadarProgress, AlmadarCheckbox and AlmadarInput, are thin wrappers. Each one packs its typed Kotlin parameters into a JSON props object and calls the matching renderer defined in another file. This keeps one JSON contract per atom while giving Kotlin callers named, defaulted parameters.

The local variants matter. AlmadarLocalButton passes the constant action local and a lambda that ignores the event, so a click stays inside the UI and is never sent to the kernel.

formatFieldValue formats a JSON primitive by a format name: currency, percent, number, boolean or date. almadarRows, almadarNested and almadarFieldLabel read rows and dotted paths and turn snake or camel names into labels. The AlmadarField class and almadarFields build a list of column descriptions from either bare strings or objects, using mapNotNull so bad entries drop out.

AlmadarFieldCell and AlmadarRecordFields draw one record. AlmadarOverflow and AlmadarRowActions draw inline buttons plus a dropdown menu, using remember and mutableStateOf for the open state. almadarActionPayload fills a navigatesTo template by replacing double-brace placeholders with row values found through a Regex. almadarSaysNothingWhenEmpty and the AlmadarEmptySlot, AlmadarErrorText and AlmadarSkeletonSlot composables cover the empty, error and loading states for lists.

```mermaid
flowchart LR
A[Typed parameters] --> B[almadarJson]
B --> C[Props JSON]
C --> D[Renderer]
D --> E[Compose UI]
```

## Activity feed lines
Lines: 793-982
AlmadarActivityLine is a small data holder with an icon, color, spin flag, text, details and raw text. almadarActivityFacts walks the activity items once and computes, for each index, whether an orbital_started item has been settled by a later orbital_done, and how many orbitals were ready when a done item arrives. It uses a map of open indexes per orbital and removeLastOrNull, so the state is tracked without mutating the items.

almadarActivityLine is one large when expression over the activity type string. Each branch returns an AlmadarActivityLine: tool calls, tool results, file operations, schema diffs, errors, plan commits, questions, analysis, orbital progress, schema changes and raw LLM responses. The schema_change branch uses two more when expressions, one for the sentence and one for the icon, keyed by the change kind. Unknown types fall through to a generic info line instead of failing.

AlmadarActivityItem turns a line into UI. A chat message from a user or assistant becomes a Surface bubble, with markdown for the assistant. Everything else is a Row with a glyph and text, and an expandable raw block opened by a local ghost button. AlmadarThinkingRow is the spinner row shown while the agent works.

## Flex rows and intrinsic sizes
Lines: 983-1112
Two event name constants, MEDIA_UPLOAD_EVENT and MEDIA_SELECT_EVENT, sit before AlmadarMonoText and AlmadarPanel. The panel is a Surface with the theme's border and either a card or muted fill, and an optional material mode that adds the backdrop blur and card image described later.

almadarScalar, almadarStrings and almadarIsAbsoluteHref are small JSON and URL readers. The Regex in the last one tests for a scheme prefix.

AlmadarFlexRow is a custom layout. It calls the Compose Layout function with a measure lambda that reproduces a CSS flex row. Each child's basis is its maxIntrinsicWidth and its floor is its minIntrinsicWidth. If the bases plus gaps overflow the limit, a loop shrinks every child in proportion to its basis but never below its floor. The idea is that a Compose layout measures children with constraints and then places them, so the container can decide each child's width before measuring it.

AlmadarIntrinsicNode is a Modifier.Node that implements LayoutModifierNode and answers intrinsic queries with declared numbers. AlmadarIntrinsicElement is the ModifierNodeElement that creates and updates it, written as a private data class so equality drives recomposition. almadarIntrinsicWidth and almadarFlexFill are the public modifiers, and AlmadarBoxWithConstraints applies almadarFlexFill because a subcomposed layout cannot answer intrinsic queries at all. almadarFieldBasis measures the digit 0 with a text measurer to size an input at twenty characters, as an HTML input would be.

## Backdrop blur and gradients
Lines: 1113-1329
AlmadarBackdropState holds a GraphicsLayer, an origin, a recording flag and a consumer count, the count being a mutableIntStateOf so Compose reacts to it. Two composition locals, LocalAlmadarBackdrop and LocalAlmadarGameOverlay, carry state down the tree, and LocalAlmadarPageHeight carries the page viewport height so almadarPageBounded can cap a scrolling child.

AlmadarBackdropHost wraps the page and, only when some material is mounted, records the whole page into a GraphicsLayer through drawWithContent, then draws it normally. The almadarBackdrop modifier then draws a blurred, optionally saturated copy of that recording behind its node, clipped to a Shape. It needs Android 12 for RenderEffect and does nothing below that. A DisposableEffect increments and decrements the consumer count, which is the Compose way to pair setup and cleanup with composition.

almadarSurfaceMaterial and almadarMaterialFill read the theme's surface token. AlmadarGradient, almadarSplitTopLevel and almadarGradientColor parse a CSS linear-gradient. almadarParseLinearGradient accepts only a plain grammar and returns null for anything else, filling in missing stop positions by interpolation. almadarGradientBrush converts the CSS angle into start and end Offsets for Brush.linearGradient. almadarResolveSvgColorVars rewrites var(--color-x) references inside inline SVG to hex colors, logging any it cannot resolve. almadarSurfaceImage paints a parsed gradient and logs and skips anything it cannot express.

```mermaid
sequenceDiagram
participant Host as BackdropHost
participant Layer as GraphicsLayer
participant Node as Material node
Node->>Host: consumers plus one
Host->>Layer: record page
Node->>Layer: draw blurred copy
```

## Fences, state viewer and modal frame
Lines: 1330-1597
AlmadarFence draws a code fence. If the language is mermaid and orbitalSceneDrawable says the Rust diagram renderer can draw it, it calls LearningCanvasRenderer; otherwise it shows CodeBlockRenderer. Both functions are defined elsewhere. remember keyed on the code avoids recomputing that check.

AlmadarStateIndicator is a pill with a glyph chosen by a when over state names such as idle, active or error. AlmadarTraitStateViewer draws a state machine from a JSON object with name, states, currentState and transitions, in three variants chosen by a when: linear, full and a compact default. It defines local lambdas typed as composable function values, namely note, rule, chip and header, and reuses them across branches.

AlmadarModalFrame lays out a titled panel with an optional close button, a scrolling body capped at eighty percent of the screen height and an optional footer node rendered through AlmadarNode. almadarModalCap and almadarModalFloor map a size name to maximum and minimum widths for the centered-card look. AlmadarHintText is a small italic caption. AlmadarRoute and almadarNavigate turn an item's event, action, href or path into an event name and payload, falling back to the NAVIGATE event.

## Diff, markdown and S-expressions
Lines: 1598-1865
almadarLineDiff computes a line diff with a longest common subsequence table, an Array of IntArray filled from the end. It then walks both lists and emits AlmadarDiffLine values of type unchanged, removed or added, with line numbers on each side. It is plain dynamic programming and uses no library.

AlmadarMdBlock and almadarParseMarkdown are a small markdown parser. Compiled Regex values at file level match headings, rules, bullets, numbered lists and table separators. The parser walks lines with a while loop and an index, flushing a pending paragraph whenever a different block begins, and emits heading, code, rule, image, quote, list and table blocks.

almadarAppendInline writes inline markdown into an AnnotatedString.Builder. It handles bold, strikethrough, code, italic and links by pushing a SpanStyle, recursing on the inner text and popping, and links also get a string annotation named url. AlmadarInlineText builds on it, adds annotation highlights and uses ClickableText to route a tap to an annotation callback, a URL open or a generic tap.

AlmadarNode renders any JSON node: a primitive becomes text, an object goes to RenderChild defined elsewhere, and an array becomes a Column. almadarSExpr prints a JSON expression as an S-expression, leaving strings that begin with the at sign unquoted since they are bindings. AlmadarChartSeries starts the chart section.

## Charts, time, corners and borders
Lines: 1866-2250
AlmadarLineCanvas, AlmadarPieCanvas and AlmadarScatterCanvas each use the Compose Canvas composable and a pointerInput modifier with detectTapGestures, so taps are hit tested by hand. The line chart picks the column from the x position and the nearest series by vertical distance. The pie chart converts the tap into an angle with atan2. The scatter chart picks the nearest point with a hypot distance. Drawing uses drawLine, drawPath, drawArc and drawCircle in a DrawScope, where px conversions come from the scope's density.

almadarTimeLabel turns a date or epoch string into a label for a period such as day, week, quarter or year, using java.time and returning the raw text when parsing fails. almadarParseDateTime tries OffsetDateTime, then LocalDateTime, then LocalDate in nested try blocks. almadarWeekStart finds the Monday of a date. AlmadarLocalInput, AlmadarRadio and AlmadarAnchoredPosition, a PopupPositionProvider that clamps a popup inside the window, fill out the inputs.

AlmadarColoredText draws themed and optionally heading styled text. Two enums, AlmadarCorner and AlmadarFlatCorner, feed almadarShape. It reads the geometry from the theme and picks RoundedCornerShape, CutCornerShape or a GenericShape built from a superellipse formula for squircle and scoop corners. almadarBorder draws a CSS-like border style such as dashed, dotted, double, groove, ridge, inset or outset by stroking paths from shape outlines. almadarSplitBrush makes the diagonal split used by inset and outset.

```mermaid
stateDiagram-v2
[*] --> Corner
Corner --> Shape : almadarShape
Shape --> Border : almadarBorder
Border --> [*]
```

## Shadows, heading voice and effects
Lines: 2251-2450
almadarInteractiveShadow reads the pressed state of an InteractionSource with collectIsPressedAsState and chooses a pressed or resting elevation layer. almadarHeadingStyle copies a TextStyle with the theme's display family, weight, slant, tracking and shadow, and almadarHeadingText applies the transform: uppercase, lowercase, capitalize or none, through an exhaustive when over an enum.

AlmadarFxParticle, almadarFxHash and almadarConfetti make deterministic confetti. The hash is an FNV style integer hash mixed with a salt, so the same seed gives the same particles on every run. almadarFxBezier solves a cubic bezier by bisection in twenty-four steps, and almadarFxEaseOut, almadarFxEaseInOut and almadarFxSegment build easings on it. AlmadarConfettiBurst draws each particle in a Canvas, applying rotate and scale with withTransform, and takes elapsed as a lambda so the value is read at draw time rather than at composition.

almadarCssColor resolves var(--color-x) or a literal CSS color. almadarDragSource and almadarDropTarget wrap the Compose drag and drop API. The target is an object expression implementing DragAndDropTarget, using rememberUpdatedState so the callbacks stay current without recreating the object.

## Motion, key events and the marquee
Lines: 2451-2654
AlmadarMonoRun and AlmadarMonoRuns draw monospaced text from styled runs with buildAnnotatedString. AlmadarMotionShape holds a resolved motion shape as plain numbers: scale, translation and whether the horizontal translation flips in right to left layouts. almadarSurfaceShape, almadarEntryShape and almadarEntryDefault read those numbers from the kernel snapshot's motion JSON, so the host never parses a CSS transform. AlmadarEnterTiming is an enum with a constructor that carries a duration name and an easing name.

almadarEnter is a Modifier built with graphicsLayer and an Animatable progress value driven by a LaunchedEffect keyed on a replay key. It does nothing when the system animator scale is zero. almadarNodeEnter, almadarSurfaceEnter and almadarSlotEnter wrap it for a node's declared enter keyword, a surface and a slot.

LocalAlmadarFieldFocusToken, CHAT_ELEMENT_SELECTED_EVENT, AlmadarBusEvent and AlmadarBus form a small event bus on a MutableSharedFlow with an extra buffer, so renderers can collect events the app emitted. almadarKeyChord, almadarDomKey and almadarDomCode convert Compose key events to DOM style key names and codes. AlmadarMarquee uses basicMarquee, flips layout direction to set travel direction, and fades both edges with a DstIn blend gradient when clip is set.

Across the crate, the individual renderers and atoms call these helpers for tokens, accessibility, JSON props, shapes and motion, so this file is the common layer under all of them. The last line of the file closes AlmadarMarquee.
