## What this file is for
Lines: 1-19
This file defines Box, the versatile layout primitive of the web renderer. The header calls it a styled div with consistent design tokens: spacing, background, border and shadow controls. Almost every other component in the renderer builds on it, so it is the place where raw container markup lives.

It imports React hooks, core types such as EventKey, EventPayload and EventEmit, cn, band shape helpers from lib/bandShapes, and several hooks and providers: useEventBus, useTapReveal, theme context functions, pressableProps, useAnimateChanges and usePrefersReducedMotion. Each is defined elsewhere.

```mermaid
flowchart LR
A[BoxProps] --> B[Box]
C[style tables] --> B
D[useEventBus] --> B
E[MarqueeTrack] --> B
```

## Option types and props
Lines: 20-141
BoxPadding, BoxMargin, BoxBg, BoxRounded and BoxShadow are unions of literal strings, the design scale. BoxMarquee is an interface for an endless moving strip with a direction, a speed in pixels per second, a clip flag and a loop flag.

BoxProps extends the div attributes without the A11yProps keys, plus A11yProps. A doc tag layoutOnly tells the pattern tools it only lays out. The props cover padding, margin and per-axis variants, bg, border, rounded, shadow, display, fullWidth, fullHeight, overflow, position, and as, a React.ElementType that makes the element type polymorphic. The behaviour props are action and actionPayload (emit UI: and the action on click), hoverEvent with a payload of hovered, tapReveal, maxWidth, and band props edgeTop, edgeBottom, edgeColor, edgeFlip, texture and backdrop that decorate a full-width section. Last come animateChanges, marquee and children.

## Style lookup tables
Lines: 143-269
A group of constant objects maps each union value to Tailwind class names: paddingStyles with its x and y variants, marginStyles with its variants, bgStyles, roundedStyles, shadowStyles, and three smaller tables for display, overflow and position. Each is a Record over its union, so a missing value is a compile error. paddingRem maps the same padding names to rem lengths, used to compute inline padding for bands. Using fixed tables means the class names appear literally in the source, which a Tailwind scanner needs in order to generate them.

## The component, state and handlers
Lines: 271-369
Box is made with React.forwardRef. The destructuring list gives defaults and pulls out click and mouse handlers, so Box can wrap them. It gets the event bus, an own ref used by useAnimateChanges, and a callback ref that merges the own and forwarded refs.

The theme logic follows. A host theme override replaces a declared data-theme and never adds one. Otherwise a declared theme is mapped to the viewer's light or dark mode by keyInViewerMode. handleClick, when an action exists, stops propagation and emits the event on the bus under UI: with the payload or an empty object, then calls the caller's onClick. handleMouseEnter and handleMouseLeave emit the hover event with hovered true or false and then call the caller's handlers.

useTapReveal handles touch: with no hover on touch, a tap emits the same hover event the mouse path emits. handlePointerDown forwards to it when enabled and then to the caller. All handlers are wrapped in useCallback.

```mermaid
sequenceDiagram
User->>Box: click
Box->>EventBus: UI action event with payload
Box->>onClick: caller handler
```

## Bands and rendering
Lines: 371-442
A box is a band when it has a backdrop, texture or an edge. The band code computes extra top and bottom padding from the padding scale so an edge shape does not cover content, and builds decorative span layers for the backdrop, texture and the edges. Layers are hidden from assistive technology.

When an action is set and the caller gives no role or tab index, pressableProps makes the box keyboard operable. The comment explains why React.createElement is used for the final render: with a polymorphic as prop, JSX loses type inference and collapses props to never, and createElement accepts the merged props without a false cast.

The class list is composed with cn from each lookup table, with the cursor and band classes. Mouse and pointer handlers are attached only when needed. The style merges maxWidth, band padding and the caller's style, the rest props follow, and data-theme and data-motion attributes are set. Children are wrapped in a MarqueeTrack when a marquee is set, and prefixed by band layers for a band.

## The marquee track
Lines: 444-477
MarqueeStyle extends CSSProperties with an optional custom property, so a CSS variable can be set in a typed object. MarqueeTrack is a private component. It measures its content with getBoundingClientRect inside useLayoutEffect, which runs before paint, and watches size changes with a ResizeObserver whose cleanup disconnects it.

It animates only when the user does not prefer reduced motion, the width is positive and the speed is positive. The duration is the width divided by the speed, which gives a constant pixel speed. The direction can be reversed and a loop uses a distance of fifty percent, since the content is rendered twice. The second copy is hidden from assistive technology. Under reduced motion the strip stands still and wraps. The file ends with a displayName and a default export.

## How the crate uses it
Lines: 475-477
The other atoms and molecules import Box from here, and the game files in this renderer use it throughout. The CSS classes named in the file, such as band and proof-marquee, are defined elsewhere in the theme styles.
