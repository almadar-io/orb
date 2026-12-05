<!-- Generated from the Orb site docs (/docs/core-concepts/localization) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Localization

One program in several languages: copy from per-locale catalogs, records seeded per locale, right-to-left layout.

A program declares the languages it ships in the `app` header. Copy moves into one catalog per language, and the viewer's locale picks which one renders.

<a id="locales"></a>

## Declaring locales

```text
app greeting [
  version: "1.0.0",
  description: "A greeting in three languages.",
  locales: [en, ar, sl]
]
```

`en` is required. For each locale, a flat JSON catalog sits beside the program at `locales/<locale>/<app>.json`:

```json
{
  "hello": "Hello from Orb",
  "cities": "{{n}} cities, seeded in your language"
}
```

<a id="i18n-t"></a>

## Using the catalog

```clojure
(render-ui main { type: stack, direction: vertical, gap: sm, children: [
  { type: typography, content: (i18n/t "hello"), variant: h3 },
  { type: typography, content: (i18n/t "cities" { n: (array/len ?data) }), variant: small }
] })
```

`(i18n/t "key")` and `@locale` are render-time: they belong inside `render-ui`, never in a guard, a `set` or an emit. `orb validate` checks the catalogs against the calls: a key missing from any declared locale, placeholders that do not match the parameters, and keys nothing uses are all reported. Keys are qualified with the app's name when the program lowers, so catalogs from many imported behaviors merge without collisions.

<a id="instances"></a>

## Records per locale

A browser-stored entity can seed different rows for each language:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/core-concepts/localization)

`std-orb-docex-greeting.lolo`

```clojure
app std-orb-docex-greeting [
  version: "1.0.0",
  description: "std-orb-docex-greeting — one program in three languages: copy from per-locale catalogs, records seeded per locale.",
  locales: [en, ar, sl]
]

orbital GreetingOrbital {
  entity City [persistent: docex_cities, browser] {
    id : string!
    name : string!
    instances [
      { id: "C-1", name: "Ljubljana" },
      { id: "C-2", name: "Riyadh" }
    ]
    instances ar [
      { id: "C-1", name: "ليوبليانا" },
      { id: "C-2", name: "الرياض" }
    ]
    instances sl [
      { id: "C-1", name: "Ljubljana" },
      { id: "C-2", name: "Rijad" }
    ]
  }

  trait GreetingView -> City [client] {
    initial: idle

    state idle {
      INIT -> idle
        (render-ui main { type: stack, direction: vertical, gap: none, children: [@trait.Greeting] })
    }
  }

  trait Greeting -> City [client] {
    initial: loading

    state loading {
      INIT -> loading
        (fetch City { emit: { success: CitiesLoaded, failure: CitiesFailed } })
      CitiesLoaded -> ready
        (emit MOVED { event: "CitiesLoaded" })
        (render-ui main { type: stack, direction: vertical, gap: sm, children: [
          { type: typography, content: (i18n/t "hello"), variant: h3 },
          { type: typography, content: (i18n/t "cities" { n: (array/len ?data) }), variant: small, color: muted },
          { type: data-list, entity: ?data, fields: [{ name: "name", label: (i18n/t "city"), variant: h3 }] }
        ] })
      CitiesFailed -> ready
        (emit MOVED { event: "CitiesFailed" })
        (render-ui main { type: alert, variant: error, message: ?error })
    }

    state ready {
      INIT -> loading
        (emit MOVED { event: "INIT" })
        (fetch City { emit: { success: CitiesLoaded, failure: CitiesFailed } })
    }

    emits {
      CitiesLoaded {
        data : [City]!
      }
      CitiesFailed {
        error : string
      }
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }
  }

  page "/greeting" -> GreetingView
}
```

`instances` holds the default locale's rows; once one `instances <locale>` block is written, every other declared locale needs one. Each locale gets its own browser database, so a visitor's records stay in one language.

<a id="routes"></a>

## Routes and direction

A site usually serves each language under a prefix: `/`, `/ar`, `/sl`. A page renders under the locale its path names, and right-to-left locales such as Arabic set `dir="rtl"` for the whole page. Long-form content, such as an article or these docs, is written once per language as its own behavior rather than as catalog keys.

<a id="native"></a>

## Writing the program itself in another language

The language's own keywords, tags and operators also exist in Arabic and Slovenian, so a program can be written natively. Your own names (entities, traits, states, events) never translate, so a native program and its English twin lower to the same `.orb`. `orb i18n vocab` prints the vocabulary.

<a id="next"></a>

## Next

The tutorials start with [a complete orbital](../tutorials/beginner/complete-orbital.md).

---

← [Standard library](../core-concepts/standard-library.md) · [Overview](../rasm/overview.md) → · [Read this page on the site](https://orb.almadar.io/docs/core-concepts/localization)
