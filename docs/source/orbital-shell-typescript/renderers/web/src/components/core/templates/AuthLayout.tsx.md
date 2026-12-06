## What this file is for
Lines: 1-23

AuthLayout is a page template for sign-in and sign-up screens. It draws a split screen with a branding panel on the side, visible on large screens only, and the form area on the other side. The form itself is not in this file: it comes from the child routes through the Outlet component of react-router-dom.

The imports include A11yProps and AssetUrl types from the core package, domPassthrough, Outlet and Link from the router, the cn helper, the translation hook and layout atoms. The file begins with a 'use client' directive.

AuthLayoutProps extends the aria attributes with the usual Omit pattern and has an optional app name, a logo node, a background image URL typed as AssetUrl, a flag to show the branding panel and optional branding content.

## The component
Lines: 25-104

AuthLayout is a function component. The app name is the prop or a translated default, using the nullish coalescing operator. The root Box is a full-height flex row.

The branding panel appears only when showBranding is true, which defaults to true. It is hidden below the large breakpoint by classes. The background image, if given, is applied as an inline style with a CSS url, and a gradient overlay sits on top of it. The content has a home link containing the logo or a fallback tile showing the first letter of the app name in upper case, and then either the custom branding content or a default heading and subtitle, made by two translation keys with the app name passed in as a parameter. Two decorative circles finish the panel.

## The form panel
Lines: 106-145

The second Box fills the remaining width, centers its content and uses the page background class. Inside, a narrow column shows a mobile logo that is hidden at the large breakpoint, since the branding panel with the logo is hidden on small screens, and then the Outlet. The Outlet component renders whatever route matches below this layout, which makes this a layout route in the router sense. displayName is set at the end.

```mermaid
flowchart LR
A[AuthLayout] --> B[Branding panel]
A --> C[Form panel]
C --> D[Outlet]
C --> E[Mobile logo]
```

How the crate uses it: the templates index re-exports it with its props type, and the generated component registry has an entry for it by name.
