## What this file is for
Lines: 1-24
This file draws the auth layout template for the iOS shell's SwiftUI renderers: a sign-in page frame with a branded panel on wide screens and a form area. The tier comment on line 4 says templates are content only, so the file arranges slots and children and holds no business logic.

AuthLayoutTemplateView is a View struct with props, an onEvent closure and the theme from the environment. The computed property appName reads the appName prop with a default of My App.

body wraps everything in a GeometryReader, which supplies the available size. The layout is wide when the width reaches the lg breakpoint from AlmadarBreakpoints. An HStack shows the branding panel at half the width when showBranding is true, which is the default, and the screen is wide, followed by the form.

```mermaid
flowchart LR
A[GeometryReader] --> B[branding]
A --> C[form]
```

## The branding panel
Lines: 26-63
branding is a ZStack of layers: the primary colour, an optional background image, a gradient from the primary colour to its hover colour, two translucent decorative circles pushed to the corners with offset, and a content column. The column has the brand at the top, flexible spacers, and either custom branding content from the brandingContent prop drawn by RenderChild, defined elsewhere, or a default welcome heading built with string interpolation and a short sentence. The clipped modifier cuts off anything that leaves the panel. Colours and sizes come from the theme and from AlmadarSizes.

## The form area and the brand mark
Lines: 65-100
form is a bounded scroll view holding a VStack. On narrow screens it adds the brand above the children, since the branding panel is hidden. The children are drawn by AtomChildren. The content gets a maximum width, padding that depends on the roomy flag, which is true from the sm breakpoint, and the theme background.

brand is a ViewBuilder method taking an onPrimary flag, which chooses colours for a dark or light background. It draws the logo from the logo prop with RenderChild, or the first letter of the app name uppercased in a rounded square, then the app name. Tapping it sends the navigate event with a payload that points to the root path, and the atomAction modifier and button trait make it behave as a control. AtomKit.navigateEvent is defined elsewhere.

```mermaid
flowchart LR
A[logo prop] --> C[brand]
B[appName first letter] --> C
C --> D[Navigate to root]
```

## How the rest of the crate uses it
Lines: 103-110
AuthLayoutRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent. The form content itself arrives through the children prop.
