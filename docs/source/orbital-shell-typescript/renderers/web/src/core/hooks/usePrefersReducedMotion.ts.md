## What this file is for
Lines: 1-8
This tiny file exports one hook, usePrefersReducedMotion, which answers whether the operating system asks for reduced motion. The comment calls it the one gate for animations driven by JavaScript, requestAnimationFrame or the camera. Animations written in CSS are collapsed elsewhere, in a base stylesheet.

It imports useMediaQuery from the file beside it. The function takes no arguments and returns a boolean. Its whole body calls useMediaQuery with the standard media query string for reduced motion. This shows a common hook idea: a custom hook is just a function that calls other hooks, so it can give a clear name to a more general hook with a fixed argument.

```mermaid
flowchart LR
A[usePrefersReducedMotion] --> B[useMediaQuery]
B --> C[prefers-reduced-motion query]
```

Because it relies on useMediaQuery, it inherits that hook's behavior: false on a server and where matchMedia is missing, and a re-render when the user changes the setting. ConfettiEffect and TypewriterText in the atoms folder call it to skip their animation, and Presence reads a related CSS variable for the same purpose.
