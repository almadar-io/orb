## What this file is for
Lines: 1-45
This file is the internationalisation layer of the web renderer's core. It lets any UI component ask for a translated string, a locale, a text direction or a formatting context through React context. Without a provider the hook still works and returns the key itself, so a component never crashes for lack of one.

The top of the file imports React primitives and three JSON catalogs, one each for English, Arabic and Slovenian, plus theme toggle labels from the std package. Each catalog carries a $meta entry that is an object, not a string, so object destructuring with a rest pattern strips it and leaves a plain string map. The helper withThemeToggle merges the theme toggle labels into a catalog under a themeToggle prefix, and uiLocales holds the result per locale. The exported TranslateFunction type is a function from a key and optional params to a string.

## The context value and provider
Lines: 46-123
I18nContextValue is an interface describing what the context carries: locale, direction (a union of the two string literals ltr and rtl), the t function, and optional messages, currency and formatLocale. Optional fields use the question mark, so older callers that omit them still type check.

I18nContext is made with createContext and a default value, which is what makes the no provider case safe: its t looks the key up in the English core catalog, falls back to the key, and replaces each double brace placeholder by splitting and joining the string. A context default is the value a consumer sees when no provider sits above it in the tree.

I18nProvider is a function component that returns React.createElement with the context provider. When documentRoot is true, a useEffect mirrors locale and direction onto the html element, and its dependency array makes it re-run only when those values change. FormatLocale reads the parent context, merges a formatLocale into it with useMemo, and re-provides it, so a subtree can change date and number rules while keeping the rest. useFormatLocale and useTranslate are thin useContext wrappers.

```mermaid
flowchart LR
A[I18nContext] --> B[I18nProvider]
A --> C[FormatLocale]
A --> D[useTranslate]
A --> E[useFormatLocale]
```

## Derived hooks and createTranslate
Lines: 124-173
RenderI18n is a small interface of locale plus messages, and useRenderI18n returns it only when the host supplied a catalog. It wraps the result in useMemo, so the object keeps the same identity across renders and downstream effects do not re-run needlessly. The return type includes undefined to say the catalog may be absent.

useFormatContext builds a FormatContext, a type imported from the format module, holding the locale, the currency (defaulting to DEFAULT_CURRENCY) and translated yes and no labels used to format booleans.

createTranslate takes a flat messages record and an optional locale and returns a closure. The closure captures the UI catalog for that locale and resolves a key by trying the app messages first, then the UI catalog, then English, then the key. The nullish coalescing operator chains those fallbacks. Interpolation replaces each placeholder with split and join, which avoids regular expression escaping.

```mermaid
sequenceDiagram
participant C as Component
participant T as t function
participant M as App messages
participant U as UI catalog
C->>T: t key params
T->>M: lookup key
T->>U: fallback lookup
T-->>C: string
```

## How the crate uses it
Lines: 173-173
The core index re-exports this module, so every organism in the renderer can call useTranslate, and the app root wraps its tree in I18nProvider. The format module, the program catalog evaluator and the locale files are defined elsewhere.
