## What this file is for
Lines: 1-26

This module decides which locale a page renders under and provides it to the tree. The header gives the order: the declared locale the path names, such as a path starting with ar, else the program's first declared locale, else the manifest's. Messages are the program's own, and the direction is set on the document, so a route change to another language switches the messages used by the renderer and the kernel.

localeValue takes an OrbitalSchema and a locale and returns an I18nContextValue. It reads the catalog for the locale with optional chaining and the nullish operator to default to an empty object. The returned object has the locale, the direction from localeDirection, the messages, a translate function from createTranslate, and a formatLocale only if the program declares one. The conditional spread of an empty object keeps the field absent otherwise, which matters under strict optional property rules.

## The LocaleRoot component
Lines: 28-40

LocaleRoot takes a manifest and children and returns an element or null. It reads the pathname from the router, loads the program into state with an effect, and keeps a failure in state. The locale is computed with localeOfPath over the program's locales, falling back to the manifest locale by the nullish operator; it stays undefined until the program is loaded.

useMemo computes the context value only when the program or locale changes, so consumers do not re-render needlessly. A failure is thrown, so an error boundary can handle it. Without a value it returns null. Otherwise it renders I18nProvider with the value and documentRoot set, which applies the language and direction to the document.

```mermaid
flowchart LR
A[loadProgram] --> C[LocaleRoot]
B[pathname] --> C
C --> D[localeValue]
D --> E[I18nProvider]
```

## How the template uses it
Lines: 40-40

App.tsx wraps its routes in LocaleRoot. The helper functions named in the imports, such as localeOfPath, are defined in the core package, not here.
