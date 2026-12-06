## What this file is for
Lines: 1-3
This file computes the locale a previewed program's route names. It imports localeDirection, pathLocale and the OrbitalSchema type from core, and createTranslate and the I18nContextValue type from the translation hooks. It is used by OrbPreview.

## The doc comment
Lines: 4-8
The comment explains the purpose. A preview follows its own route the way a served app's LocaleRoot follows the URL, because the locale is the route, and it keeps the host's locale when its route names none. The value it returns is the provider value the preview renders under.

## routeLocaleValue
Lines: 9-14
routeLocaleValue takes an optional path, an optional schema and the inherited locale string. It asks pathLocale for the locale named by the path among the schema's locales, defaulting to an empty list. When the path or schema is missing, or no locale is named, or the named locale equals the inherited one, it returns undefined, which tells the caller to add no provider. Otherwise it reads the messages for that locale from the schema, defaulting to an empty object, and returns an object with the locale, its direction from localeDirection, the messages and a translate function built by createTranslate. The return type, a value or undefined, makes the no-override case explicit.

```mermaid
flowchart LR
A[path and schema] --> B[pathLocale]
B -->|none or same| C[undefined]
B -->|new locale| D[I18nContextValue]
```

## How the crate uses it
Lines: 14-14
OrbPreview calls it in a memo keyed on the lazy route path or the current path, and wraps its tree in an I18nProvider only when the result is defined. The definitions of pathLocale and createTranslate are in other packages and files.

```mermaid
sequenceDiagram
participant Preview as OrbPreview
participant Fn as routeLocaleValue
Preview->>Fn: path, schema, locale
Fn-->>Preview: value or undefined
Preview->>Preview: wrap in I18nProvider
```
