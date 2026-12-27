<!-- Generated from the Orb site docs (/docs/reference/behaviors/store) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Storage

46 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-answer-cache`

the browser's last answer to a keyed ask, shown at once while the host answers again (stale-while-revalidate). Composed beside an asker, it hears the ask (ASKED { key }) and the host's answer (ANSWERED, the answer's own payload with its key). On an ask it reads the answer last kept under that key from the kv store (config.store, IndexedDB in a browser) and, when one is kept and no newer answer to that key has arrived meanwhile, emits it as CACHED_ANSWER, which the call site names as the answer event so the asker paints it as it would the host's. The host's answer still arrives, is painted over it, and is kept for the next visit. Answers are kept and read only for a signed-in viewer, under that viewer's id; a viewer's first ask deletes every answer kept for anyone else, and the store is emptied on config.clearOn (sign-out), so one browser never shows a viewer another viewer's answers even when a sign-out navigates away before its clear finishes. A kv failure is a miss: it never blocks or fails the ask. The kept key is the asker's key (with the viewer's id), and the device store is keyed by the program's name alone, so an answer whose text depends on the viewer's locale carries the locale in its own key (for example `sl:<key>`): one language never paints another's answer.

```clojure
uses AnswerCache from "std/behaviors/std-answer-cache"
```

Entity: `AnswerCacheRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AnswerCache` | `ASKED`, `CACHE_READ`, `CACHE_MISSED`, `ANSWERED`, `CACHE_KEPT`, `CLEAR`, `CACHE_LISTED`, `CACHE_OTHERS_LISTED` | `CACHED_ANSWER` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AnswerCache` | `store` | `string` | Store |

### `std-asset-types`

the one definition of the asset vocabulary. Entity Asset carries a visual asset (url, atlas, sprite, role, category, animations, style, fxKind, dimension, aspect, prompt, choreography); entity AssetPackManifest carries a board's pack (pack, version, base, assets keyed group/name). Boards and asset atoms compose these entities instead of redeclaring the shape.

```clojure
uses AssetTypes from "std/behaviors/std-asset-types"
```

Entity: `AssetPackManifest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AssetTypesHolder` | none | none |

### `std-cache-aside`

store atom — std-cache-aside (states: cached, empty, error, loading, stale)

```clojure
uses CacheAside from "std/behaviors/std-cache-aside"
```

Entity: `CacheEntry` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FetchButton` | none | `FETCH` |
| `InvalidateButton` | none | `INVALIDATE` |
| `RefreshButton` | none | `REFRESH` |
| `RetryButton` | none | `FETCH` |
| `CacheEntryCacheManager` | `FETCH`, `CacheEntryLoaded`, `CacheEntryLoadFailed`, `CacheEntryUpdateFailed`, `CacheEntryUpdated`, `INVALIDATE`, `CACHED`, `REFRESH` | `CacheEntryLoaded`, `CacheEntryLoadFailed`, `CacheEntryUpdated`, `CacheEntryUpdateFailed`, `CACHE_ENTRY_OPENED` |
| `CacheEntryCacheManagerInlineIconRender1` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender2` | none | none |
| `CacheEntryCacheManagerInlineDividerRender3` | none | none |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | none | none |
| `CacheEntryCacheManagerInlineIconRender5` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender6` | none | none |
| `CacheEntryCacheManagerInlineDividerRender7` | none | none |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | none | none |
| `CacheEntryCacheManagerInlineIconRender9` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender10` | none | none |
| `CacheEntryCacheManagerInlineStatusDotRender11` | none | none |
| `CacheEntryCacheManagerInlineDividerRender12` | none | none |
| `CacheEntryCacheManagerInlineIconRender17` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender18` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender19` | none | none |
| `CacheEntryCacheManagerInlineIconRender20` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender21` | none | none |
| `CacheEntryCacheManagerInlineDividerRender22` | none | none |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | none | none |
| `CacheEntryCacheManagerInlineIconRender24` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender25` | none | none |
| `CacheEntryCacheManagerInlineStatusDotRender26` | none | none |
| `CacheEntryCacheManagerInlineDividerRender27` | none | none |
| `CacheEntryCacheManagerInlineAlertRender28` | none | none |
| `CacheEntryCacheManagerInlineSpinnerRender29` | none | none |
| `CacheEntryCacheManagerInlineIconRender30` | none | none |
| `CacheEntryCacheManagerInlineTypographyRender31` | none | none |
| `CacheEntryCacheManagerInlineDividerRender32` | none | none |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | none | none |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FetchButton` | `action` | `event` | Action |
| `FetchButton` | `actionPayload` | `FetchPayload` | Action Payload |
| `FetchButton` | `ariaBusy` | `boolean` | Aria-busy |
| `FetchButton` | `ariaCurrent` | `string` | Aria-current |
| `FetchButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `FetchButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `FetchButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `FetchButton` | `ariaLabel` | `string` | Aria-label |
| `FetchButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `FetchButton` | `ariaLive` | `string` | Aria-live |
| `FetchButton` | `ariaPressed` | `string` | Aria-pressed |
| `FetchButton` | `ariaSelected` | `boolean` | Aria-selected |
| `FetchButton` | `className` | `string` | Class Name |
| `FetchButton` | `dir` | `string` | Dir |
| `FetchButton` | `disabled` | `boolean` | Disabled |
| `FetchButton` | `enter` | `string` | Enter |
| `FetchButton` | `enterDelay` | `number` | Enter Delay |
| `FetchButton` | `href` | `string` | Href |
| `FetchButton` | `htmlType` | `string` | HTML Type |
| `FetchButton` | `icon` | `icon` | Icon |
| `FetchButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `FetchButton` | `iconRight` | `icon` | Icon Right |
| `FetchButton` | `isLoading` | `boolean` | Is Loading |
| `FetchButton` | `label` | `string` | Label |
| `FetchButton` | `lang` | `string` | Lang |
| `FetchButton` | `role` | `string` | Role |
| `FetchButton` | `size` | `string` | Size |
| `FetchButton` | `skeleton` | `string` | Skeleton |
| `FetchButton` | `tabIndex` | `number` | Tab Index |
| `FetchButton` | `variant` | `string` | Variant |
| `InvalidateButton` | `action` | `event` | Action |
| `InvalidateButton` | `actionPayload` | `InvalidatePayload` | Action Payload |
| `InvalidateButton` | `ariaBusy` | `boolean` | Aria-busy |
| `InvalidateButton` | `ariaCurrent` | `string` | Aria-current |
| `InvalidateButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `InvalidateButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `InvalidateButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `InvalidateButton` | `ariaLabel` | `string` | Aria-label |
| `InvalidateButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `InvalidateButton` | `ariaLive` | `string` | Aria-live |
| `InvalidateButton` | `ariaPressed` | `string` | Aria-pressed |
| `InvalidateButton` | `ariaSelected` | `boolean` | Aria-selected |
| `InvalidateButton` | `className` | `string` | Class Name |
| `InvalidateButton` | `dir` | `string` | Dir |
| `InvalidateButton` | `disabled` | `boolean` | Disabled |
| `InvalidateButton` | `enter` | `string` | Enter |
| `InvalidateButton` | `enterDelay` | `number` | Enter Delay |
| `InvalidateButton` | `href` | `string` | Href |
| `InvalidateButton` | `htmlType` | `string` | HTML Type |
| `InvalidateButton` | `icon` | `icon` | Icon |
| `InvalidateButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `InvalidateButton` | `iconRight` | `icon` | Icon Right |
| `InvalidateButton` | `isLoading` | `boolean` | Is Loading |
| `InvalidateButton` | `label` | `string` | Label |
| `InvalidateButton` | `lang` | `string` | Lang |
| `InvalidateButton` | `role` | `string` | Role |
| `InvalidateButton` | `size` | `string` | Size |
| `InvalidateButton` | `skeleton` | `string` | Skeleton |
| `InvalidateButton` | `tabIndex` | `number` | Tab Index |
| `InvalidateButton` | `variant` | `string` | Variant |
| `RefreshButton` | `action` | `event` | Action |
| `RefreshButton` | `actionPayload` | `RefreshPayload` | Action Payload |
| `RefreshButton` | `ariaBusy` | `boolean` | Aria-busy |
| `RefreshButton` | `ariaCurrent` | `string` | Aria-current |
| `RefreshButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `RefreshButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RefreshButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `RefreshButton` | `ariaLabel` | `string` | Aria-label |
| `RefreshButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RefreshButton` | `ariaLive` | `string` | Aria-live |
| `RefreshButton` | `ariaPressed` | `string` | Aria-pressed |
| `RefreshButton` | `ariaSelected` | `boolean` | Aria-selected |
| `RefreshButton` | `className` | `string` | Class Name |
| `RefreshButton` | `dir` | `string` | Dir |
| `RefreshButton` | `disabled` | `boolean` | Disabled |
| `RefreshButton` | `enter` | `string` | Enter |
| `RefreshButton` | `enterDelay` | `number` | Enter Delay |
| `RefreshButton` | `href` | `string` | Href |
| `RefreshButton` | `htmlType` | `string` | HTML Type |
| `RefreshButton` | `icon` | `icon` | Icon |
| `RefreshButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `RefreshButton` | `iconRight` | `icon` | Icon Right |
| `RefreshButton` | `isLoading` | `boolean` | Is Loading |
| `RefreshButton` | `label` | `string` | Label |
| `RefreshButton` | `lang` | `string` | Lang |
| `RefreshButton` | `role` | `string` | Role |
| `RefreshButton` | `size` | `string` | Size |
| `RefreshButton` | `skeleton` | `string` | Skeleton |
| `RefreshButton` | `tabIndex` | `number` | Tab Index |
| `RefreshButton` | `variant` | `string` | Variant |
| `RetryButton` | `action` | `event` | Action |
| `RetryButton` | `actionPayload` | `FetchPayload` | Action Payload |
| `RetryButton` | `ariaBusy` | `boolean` | Aria-busy |
| `RetryButton` | `ariaCurrent` | `string` | Aria-current |
| `RetryButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `RetryButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RetryButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `RetryButton` | `ariaLabel` | `string` | Aria-label |
| `RetryButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RetryButton` | `ariaLive` | `string` | Aria-live |
| `RetryButton` | `ariaPressed` | `string` | Aria-pressed |
| `RetryButton` | `ariaSelected` | `boolean` | Aria-selected |
| `RetryButton` | `className` | `string` | Class Name |
| `RetryButton` | `dir` | `string` | Dir |
| `RetryButton` | `disabled` | `boolean` | Disabled |
| `RetryButton` | `enter` | `string` | Enter |
| `RetryButton` | `enterDelay` | `number` | Enter Delay |
| `RetryButton` | `href` | `string` | Href |
| `RetryButton` | `htmlType` | `string` | HTML Type |
| `RetryButton` | `icon` | `icon` | Icon |
| `RetryButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `RetryButton` | `iconRight` | `icon` | Icon Right |
| `RetryButton` | `isLoading` | `boolean` | Is Loading |
| `RetryButton` | `label` | `string` | Label |
| `RetryButton` | `lang` | `string` | Lang |
| `RetryButton` | `role` | `string` | Role |
| `RetryButton` | `size` | `string` | Size |
| `RetryButton` | `skeleton` | `string` | Skeleton |
| `RetryButton` | `tabIndex` | `number` | Tab Index |
| `RetryButton` | `variant` | `string` | Variant |
| `CacheEntryCacheManager` | `emptyLook` | `string` | Empty-state look |
| `CacheEntryCacheManager` | `rowOpenEvent` | `event` | On row click |
| `CacheEntryCacheManager` | `tableLook` | `string` | Table look |
| `CacheEntryCacheManagerInlineIconRender1` | `animation` | `string` | Animation |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineIconRender1` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineIconRender1` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineIconRender1` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineIconRender1` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineIconRender1` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineIconRender1` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineIconRender1` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineIconRender1` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineIconRender1` | `name` | `string` | Name |
| `CacheEntryCacheManagerInlineIconRender1` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineIconRender1` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineIconRender1` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineIconRender1` | `strokeWidth` | `number` | Stroke Width |
| `CacheEntryCacheManagerInlineIconRender1` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineIconRender1` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender2` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender2` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender2` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender2` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender2` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender2` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender2` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender2` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender2` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender2` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender2` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender2` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender2` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender2` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender2` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender2` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender2` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender2` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender2` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender2` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender2` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender2` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineDividerRender3` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineDividerRender3` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineDividerRender3` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineDividerRender3` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineDividerRender3` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineDividerRender3` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineDividerRender3` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineDividerRender3` | `orientation` | `string` | Orientation |
| `CacheEntryCacheManagerInlineDividerRender3` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineDividerRender3` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineDividerRender3` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender3` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `actionEvent` | `event` | Action Event |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `actionLabel` | `string` | Action Label |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `description` | `string` | Description |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `destructive` | `boolean` | Destructive |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `look` | `string` | Look |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `message` | `string` | Message |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `onAction` | `event` | On Action |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `title` | `string` | Title |
| `CacheEntryCacheManagerInlineEmptyStateRender4` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineIconRender5` | `animation` | `string` | Animation |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineIconRender5` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineIconRender5` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineIconRender5` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineIconRender5` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineIconRender5` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineIconRender5` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineIconRender5` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineIconRender5` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineIconRender5` | `name` | `string` | Name |
| `CacheEntryCacheManagerInlineIconRender5` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineIconRender5` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineIconRender5` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineIconRender5` | `strokeWidth` | `number` | Stroke Width |
| `CacheEntryCacheManagerInlineIconRender5` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineIconRender5` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender6` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender6` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender6` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender6` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender6` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender6` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender6` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender6` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender6` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender6` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender6` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender6` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender6` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender6` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender6` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender6` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender6` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender6` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender6` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender6` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender6` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender6` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineDividerRender7` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineDividerRender7` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineDividerRender7` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineDividerRender7` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineDividerRender7` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineDividerRender7` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineDividerRender7` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineDividerRender7` | `orientation` | `string` | Orientation |
| `CacheEntryCacheManagerInlineDividerRender7` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineDividerRender7` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineDividerRender7` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender7` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `actionEvent` | `event` | Action Event |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `actionLabel` | `string` | Action Label |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `description` | `string` | Description |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `destructive` | `boolean` | Destructive |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `look` | `string` | Look |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `message` | `string` | Message |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `onAction` | `event` | On Action |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `title` | `string` | Title |
| `CacheEntryCacheManagerInlineEmptyStateRender8` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineIconRender9` | `animation` | `string` | Animation |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineIconRender9` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineIconRender9` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineIconRender9` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineIconRender9` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineIconRender9` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineIconRender9` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineIconRender9` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineIconRender9` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineIconRender9` | `name` | `string` | Name |
| `CacheEntryCacheManagerInlineIconRender9` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineIconRender9` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineIconRender9` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineIconRender9` | `strokeWidth` | `number` | Stroke Width |
| `CacheEntryCacheManagerInlineIconRender9` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineIconRender9` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender10` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender10` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender10` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender10` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender10` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender10` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender10` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender10` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender10` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender10` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender10` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender10` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender10` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender10` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender10` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender10` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender10` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender10` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender10` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender10` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender10` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender10` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `pulse` | `boolean` | Pulse |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `status` | `string` | Status |
| `CacheEntryCacheManagerInlineStatusDotRender11` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineDividerRender12` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineDividerRender12` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineDividerRender12` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineDividerRender12` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineDividerRender12` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineDividerRender12` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineDividerRender12` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineDividerRender12` | `orientation` | `string` | Orientation |
| `CacheEntryCacheManagerInlineDividerRender12` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineDividerRender12` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineDividerRender12` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender12` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineIconRender17` | `animation` | `string` | Animation |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineIconRender17` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineIconRender17` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineIconRender17` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineIconRender17` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineIconRender17` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineIconRender17` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineIconRender17` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineIconRender17` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineIconRender17` | `name` | `string` | Name |
| `CacheEntryCacheManagerInlineIconRender17` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineIconRender17` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineIconRender17` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineIconRender17` | `strokeWidth` | `number` | Stroke Width |
| `CacheEntryCacheManagerInlineIconRender17` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineIconRender17` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender18` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender18` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender18` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender18` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender18` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender18` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender18` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender18` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender18` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender18` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender18` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender18` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender18` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender18` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender18` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender18` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender18` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender18` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender18` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender18` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender18` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender18` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineTypographyRender19` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender19` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender19` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender19` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender19` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender19` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender19` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender19` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender19` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender19` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender19` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender19` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender19` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender19` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender19` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender19` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender19` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender19` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender19` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender19` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender19` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender19` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineIconRender20` | `animation` | `string` | Animation |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineIconRender20` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineIconRender20` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineIconRender20` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineIconRender20` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineIconRender20` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineIconRender20` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineIconRender20` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineIconRender20` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineIconRender20` | `name` | `string` | Name |
| `CacheEntryCacheManagerInlineIconRender20` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineIconRender20` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineIconRender20` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineIconRender20` | `strokeWidth` | `number` | Stroke Width |
| `CacheEntryCacheManagerInlineIconRender20` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineIconRender20` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender21` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender21` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender21` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender21` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender21` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender21` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender21` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender21` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender21` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender21` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender21` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender21` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender21` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender21` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender21` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender21` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender21` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender21` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender21` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender21` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender21` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender21` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineDividerRender22` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineDividerRender22` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineDividerRender22` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineDividerRender22` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineDividerRender22` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineDividerRender22` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineDividerRender22` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineDividerRender22` | `orientation` | `string` | Orientation |
| `CacheEntryCacheManagerInlineDividerRender22` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineDividerRender22` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineDividerRender22` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender22` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `actionEvent` | `event` | Action Event |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `actionLabel` | `string` | Action Label |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `description` | `string` | Description |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `destructive` | `boolean` | Destructive |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `look` | `string` | Look |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `message` | `string` | Message |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `onAction` | `event` | On Action |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `title` | `string` | Title |
| `CacheEntryCacheManagerInlineEmptyStateRender23` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineIconRender24` | `animation` | `string` | Animation |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineIconRender24` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineIconRender24` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineIconRender24` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineIconRender24` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineIconRender24` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineIconRender24` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineIconRender24` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineIconRender24` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineIconRender24` | `name` | `string` | Name |
| `CacheEntryCacheManagerInlineIconRender24` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineIconRender24` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineIconRender24` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineIconRender24` | `strokeWidth` | `number` | Stroke Width |
| `CacheEntryCacheManagerInlineIconRender24` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineIconRender24` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender25` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender25` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender25` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender25` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender25` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender25` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender25` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender25` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender25` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender25` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender25` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender25` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender25` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender25` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender25` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender25` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender25` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender25` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender25` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender25` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender25` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender25` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `pulse` | `boolean` | Pulse |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `status` | `string` | Status |
| `CacheEntryCacheManagerInlineStatusDotRender26` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineDividerRender27` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineDividerRender27` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineDividerRender27` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineDividerRender27` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineDividerRender27` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineDividerRender27` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineDividerRender27` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineDividerRender27` | `orientation` | `string` | Orientation |
| `CacheEntryCacheManagerInlineDividerRender27` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineDividerRender27` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineDividerRender27` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender27` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineAlertRender28` | `actions` | `node` | Actions |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineAlertRender28` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineAlertRender28` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineAlertRender28` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineAlertRender28` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineAlertRender28` | `dismissEvent` | `event` | Dismiss Event |
| `CacheEntryCacheManagerInlineAlertRender28` | `dismissible` | `boolean` | Dismissible |
| `CacheEntryCacheManagerInlineAlertRender28` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineAlertRender28` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineAlertRender28` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineAlertRender28` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineAlertRender28` | `message` | `string` | Message |
| `CacheEntryCacheManagerInlineAlertRender28` | `onClose` | `event` | On Close |
| `CacheEntryCacheManagerInlineAlertRender28` | `onDismiss` | `event` | On Dismiss |
| `CacheEntryCacheManagerInlineAlertRender28` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineAlertRender28` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineAlertRender28` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineAlertRender28` | `title` | `string` | Title |
| `CacheEntryCacheManagerInlineAlertRender28` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `overlay` | `boolean` | Overlay |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineSpinnerRender29` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineIconRender30` | `animation` | `string` | Animation |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineIconRender30` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineIconRender30` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineIconRender30` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineIconRender30` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineIconRender30` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineIconRender30` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineIconRender30` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineIconRender30` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineIconRender30` | `name` | `string` | Name |
| `CacheEntryCacheManagerInlineIconRender30` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineIconRender30` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineIconRender30` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineIconRender30` | `strokeWidth` | `number` | Stroke Width |
| `CacheEntryCacheManagerInlineIconRender30` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineIconRender30` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender31` | `align` | `string` | Align |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineTypographyRender31` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineTypographyRender31` | `asProp` | `string` | As |
| `CacheEntryCacheManagerInlineTypographyRender31` | `children` | `node` | Children |
| `CacheEntryCacheManagerInlineTypographyRender31` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineTypographyRender31` | `color` | `string` | Color |
| `CacheEntryCacheManagerInlineTypographyRender31` | `content` | `node` | Content |
| `CacheEntryCacheManagerInlineTypographyRender31` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineTypographyRender31` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineTypographyRender31` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineTypographyRender31` | `format` | `string` | Format |
| `CacheEntryCacheManagerInlineTypographyRender31` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineTypographyRender31` | `level` | `number` | Level |
| `CacheEntryCacheManagerInlineTypographyRender31` | `overflow` | `string` | Overflow |
| `CacheEntryCacheManagerInlineTypographyRender31` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineTypographyRender31` | `size` | `string` | Size |
| `CacheEntryCacheManagerInlineTypographyRender31` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineTypographyRender31` | `style` | `Map<string,string>` | Style |
| `CacheEntryCacheManagerInlineTypographyRender31` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineTypographyRender31` | `truncate` | `boolean` | Truncate |
| `CacheEntryCacheManagerInlineTypographyRender31` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineTypographyRender31` | `weight` | `string` | Weight |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineDividerRender32` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineDividerRender32` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineDividerRender32` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineDividerRender32` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineDividerRender32` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineDividerRender32` | `label` | `string` | Label |
| `CacheEntryCacheManagerInlineDividerRender32` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineDividerRender32` | `orientation` | `string` | Orientation |
| `CacheEntryCacheManagerInlineDividerRender32` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineDividerRender32` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineDividerRender32` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineDividerRender32` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `actionEvent` | `event` | Action Event |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `actionLabel` | `string` | Action Label |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `description` | `string` | Description |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `destructive` | `boolean` | Destructive |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `look` | `string` | Look |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `message` | `string` | Message |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `onAction` | `event` | On Action |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `title` | `string` | Title |
| `CacheEntryCacheManagerInlineEmptyStateRender33` | `variant` | `string` | Variant |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `actionEvent` | `event` | Action Event |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `actionLabel` | `string` | Action Label |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaBusy` | `boolean` | Aria-busy |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaCurrent` | `string` | Aria-current |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaDescribedby` | `string` | Aria-describedby |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaHidden` | `boolean` | Aria-hidden |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaLabel` | `string` | Aria-label |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaLive` | `string` | Aria-live |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaPressed` | `string` | Aria-pressed |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `ariaSelected` | `boolean` | Aria-selected |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `className` | `string` | Class Name |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `description` | `string` | Description |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `destructive` | `boolean` | Destructive |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `dir` | `string` | Dir |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `enter` | `string` | Enter |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `enterDelay` | `number` | Enter Delay |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `icon` | `icon` | Icon |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `lang` | `string` | Lang |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `look` | `string` | Look |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `message` | `string` | Message |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `onAction` | `event` | On Action |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `role` | `string` | Role |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `skeleton` | `string` | Skeleton |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `tabIndex` | `number` | Tab Index |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `title` | `string` | Title |
| `CacheEntryCacheManagerInlineEmptyStateRender34` | `variant` | `string` | Variant |

### `std-cascade-on-delete`

relational `owns` cascade. Listens for a parent-deleted sentinel (`ParentDeleted` — rename via traitOverrides.events to the consumer's actual parent-deleted event), then deletes every dependent row whose `foreignKeyField` points at the deleted parent — via a self-driving loop (delete the head of the matching set, re-fetch until none remain; each fetch is filtered by the foreign key store-side and reads one row). Emits `CascadeRowDeleted` per row and `CascadeCompleted` when done. Off until `enabled: true`. Compose one trait per dependent entity: `uses std-cascade-on-delete`, then `trait Cascade = CascadeOnDelete.traits.CascadeOnDeleteGate -> CascadeLog { config { enabled: true, parentEntity: Parent, dependentEntity: Child, foreignKeyField: parentId } listens { *.ParentRemoved -> ParentDeleted } }`, where the parent trait emits the delete it applied with the parent row id in `data.id`.

```clojure
uses CascadeOnDelete from "std/behaviors/std-cascade-on-delete"
```

Entity: `CascadeLog` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CascadeOnDeleteGate` | `CascadeFailed`, `ParentDeleted`, `DepsLoaded`, `CascadeStepped` | `CascadeRowDeleted`, `CascadeCompleted`, `DepsLoaded`, `CascadeStepped`, `CascadeFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CascadeOnDeleteGate` | `dependentEntity` | `entity` | Dependent entity |
| `CascadeOnDeleteGate` | `enabled` | `boolean` | Delete related records too |
| `CascadeOnDeleteGate` | `foreignKeyField` | `string` | Foreign-key field |
| `CascadeOnDeleteGate` | `parentEntity` | `entity` | Parent entity |

### `std-couchdb`

a row-store driver over the CouchDB REST API, the std twin of the kernel's CouchDB backend (one typed verb contract: ROW_READ, ROW_LIST, ROWS_QUERY, ROWS_WRITE; replies ROW_FOUND, ROWS_LISTED, ROWS_PAGE, ROWS_IDS, ROWS_WRITTEN, STORE_UNSUPPORTED, STORE_FAILED). An entity type is one database, named by the verb's declared collection or like its Postgres table (TimeEntry is time_entries); a row is the document whose _id is the id, and every answer hands the row back without _id and _rev. ROWS_QUERY translates the typed row query to a Mango selector sorted on _id and answers STORE_UNSUPPORTED with the reason for a query Mango cannot carry with the shared semantics (a contains leaf, an ordering comparison on a string, a nearest ask, an order other than by id); a total of none skips the count request and an ids query asks for _id only. ROWS_WRITE runs the ops in order, each its own _rev-guarded write; a guard is tested in process on the row read and a guard that fails is refused; a failure stops the run, an atomic batch is STORE_UNSUPPORTED and a rekey op fails the batch (rekey is unsupported by this store). The internal COUCH_* events are the per-document steps. COUCH_GET answers COUCH_ROW or COUCH_ROW_ABSENT (404). COUCH_CREATE makes the database once (PUT /db, 201 or 202 made, 409 or 412 already there) then PUTs the document; a 409 is COUCH_DUPLICATE_ID. COUCH_UPDATE merges changes over the stored document, COUCH_UPSERT replaces it keeping its createdAt, COUCH_DELETE removes it: each reads the document for its _rev and writes conditioned on it, and a 409 re-reads and tries again up to maxAttempts times before COUCH_FAILED (changed concurrently). COUCH_LIST reads /db/_all_docs; COUCH_FIND POSTs a Mango selector to /db/_find (404 is an empty answer), reads every page through the bookmark when no limit is given and counts the total when a full window cannot say it. Requests carry a Basic Authorization header from the user and password credentials. A non-2xx reply answers COUCH_FAILED with CouchDB's reason; an unreachable server answers status 0. One request is in flight per frame: the store seam asks the driver in a frame keyed by the ask (EXEC-STORE-4), and orb validate refuses a trait outside the driver that emits a row verb (ORB_STORE_VERB_OUTSIDE_SEAM).

```clojure
uses Couchdb from "std/behaviors/std-couchdb"
```

Entity: `CouchCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CouchHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CouchHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CouchTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `RowStoreDriver` | `ROW_READ`, `ROW_LIST`, `ROWS_ENSURE_INDEXES`, `ROWS_QUERY`, `COUCH_PLAN`, `ROWS_WRITE`, `COUCH_STEP`, `COUCH_DISPATCH`, `COUCH_ROW`, `COUCH_ROW_ABSENT`, `COUCH_LISTED`, `COUCH_FOUND`, `COUCH_FAILED`, `COUCH_CREATED`, `COUCH_DUPLICATE_ID`, `COUCH_UPSERTED`, `COUCH_UPDATED`, `COUCH_DELETED`, `COUCH_NOT_FOUND`, `COUCH_REFUSED`, `COUCH_OUTCOME`, `COUCH_GET`, `COUCH_CREATE`, `COUCH_UPSERT`, `COUCH_UPDATE`, `COUCH_DELETE`, `COUCH_LIST`, `COUCH_FIND`, `COUCH_IDX_DB_REPLIED`, `COUCH_IDX_REPLIED`, `COUCH_UNREACHABLE`, `COUCH_GET_REPLIED`, `COUCH_ENSURE_REPLIED`, `COUCH_READ_REPLIED`, `COUCH_WRITE_REPLIED`, `COUCH_LIST_REPLIED`, `COUCH_FIND_REPLIED`, `COUCH_COUNT_REPLIED` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `ROWS_INDEXES_ENSURED`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `COUCH_GET`, `COUCH_CREATE`, `COUCH_UPSERT`, `COUCH_UPDATE`, `COUCH_DELETE`, `COUCH_LIST`, `COUCH_FIND`, `COUCH_PLAN`, `COUCH_STEP`, `COUCH_DISPATCH`, `COUCH_OUTCOME`, `COUCH_ROW`, `COUCH_ROW_ABSENT`, `COUCH_CREATED`, `COUCH_DUPLICATE_ID`, `COUCH_UPDATED`, `COUCH_UPSERTED`, `COUCH_DELETED`, `COUCH_NOT_FOUND`, `COUCH_REFUSED`, `COUCH_LISTED`, `COUCH_FOUND`, `COUCH_FAILED`, `COUCH_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CouchHttp` | `alpn` | `[string]` | ALPN |
| `CouchHttp` | `bodyMethods` | `[string]` | Body methods |
| `CouchHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CouchHttp` | `credential` | `secret` | Credential |
| `CouchHttp` | `credentialEncode` | `string` | Credential encode |
| `CouchHttp` | `credentialHeader` | `string` | Credential header |
| `CouchHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CouchHttp` | `credentialIn` | `string` | Credential placement |
| `CouchHttp` | `credentialName` | `string` | Credential name |
| `CouchHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CouchHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CouchHttp` | `credentialScope` | `string` | Credential scope |
| `CouchHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CouchHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CouchHttp` | `hexDigits` | `string` | Hex digits |
| `CouchHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CouchHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CouchHttp` | `lengthPattern` | `string` | Content length |
| `CouchHttp` | `maxBody` | `number` | Largest body |
| `CouchHttp` | `maxHead` | `number` | Largest head |
| `CouchHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CouchHttp` | `pool` | `string` | Connection pool |
| `CouchHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CouchHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CouchHttp` | `recvBytes` | `number` | Read size |
| `CouchHttp` | `serverName` | `string` | Server name |
| `CouchHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CouchHttp` | `statusLinePattern` | `string` | Status line |
| `CouchHttp` | `stepOwner` | `string` |  |
| `CouchHttp` | `streams` | `[string]` | Streams |
| `CouchHttp` | `targetPattern` | `string` | Target |
| `CouchHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CouchHttp` | `tokenPattern` | `string` | Token |
| `CouchHttp` | `valuePattern` | `string` | Header value |
| `CouchTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `CouchTimeout` | `stepOwner` | `string` |  |
| `CouchTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `RowStoreDriver` | `maxAttempts` | `number` | Write attempts |
| `RowStoreDriver` | `pageSize` | `number` | Page size |
| `RowStoreDriver` | `queryCapabilities` | `QueryCapabilities` |  |
| `RowStoreDriver` | `writeCapabilities` | `WriteCapabilities` |  |

### `std-cross-reference`

join-table primitive for N:M relationships. Listens for LinkRequested/UnlinkRequested/FETCH_LINKS_FOR and manages the junction collection (default CrossRefLink [persistent: cross_ref_links]). Rebind via linkedEntity={YourJunction} to your consumer junction; if your junction's id fields differ from leftId/rightId, override them with fields{} renames at the call site. A rebind target must supply leftId, rightId, createdAt, filteredLinks. Emits LinkCreated, LinkRemoved, LinksLoaded as external broadcasts for downstream consumers.

```clojure
uses CrossReference from "std/behaviors/std-cross-reference"
```

Entity: `CrossRefLink` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CrossReferenceGate` | `LinkRequested`, `UnlinkRequested`, `LinkRemoved`, `LinkCreated`, `FETCH_LINKS_FOR`, `LinksFetched`, `LinkOpFailed` | `LinkCreated`, `LinkRemoved`, `LinksLoaded`, `LinksFetched`, `LinkOpFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CrossReferenceGate` | `maxRows` | `number` | Links per left id |

### `std-daily-quota`

daily caps on something people start (a run, a question to an assistant): at most `cap` a day for each subject and at most `totalCap` a day for all subjects together, counted per UTC date (YYYY-MM-DD) in QuotaDay rows: `<date>|<subject>` for a subject and `<date>|*` for the total. QUOTA_PEEK { key, subject } answers QUOTA_LEFT { key, left }, how many the subject may still start today. QUOTA_CLAIM { key, subject } takes one: when the subject's count or the total has reached its cap it answers QUOTA_REFUSED { key, scope } (scope `subject` or `total`) and counts nothing; otherwise it counts one for the subject and one for the total and answers QUOTA_GRANTED { key, left }, what the subject may still start after this one. A subject that is empty or `*` answers QUOTA_FAILED, as does a count that cannot be read or saved. One peek or claim runs at a time; one asked while another runs answers QUOTA_REFUSED with scope `busy`. Two claims made at the same moment in different sessions may each read the count before the other saves it. The rows are readable and writable by any viewer and deleted by none (they hold counts and subject ids, nothing else); a composer that wants stricter policies retargets QuotaDay onto its own entity. Headless.

```clojure
uses DailyQuota from "std/behaviors/std-daily-quota"
```

Entity: `QuotaCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DailyQuota` | `QUOTA_PEEK`, `QUOTA_CLAIM`, `QUOTA_READ`, `QuotaMineRead`, `QuotaUnread`, `QUOTA_READ_TOTAL`, `QuotaTotalRead`, `QuotaMineSaved`, `QuotaUnsaved`, `QuotaTotalSaved` | `QUOTA_READ`, `QUOTA_READ_TOTAL`, `QUOTA_LEFT`, `QUOTA_GRANTED`, `QUOTA_REFUSED`, `QUOTA_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DailyQuota` | `cap` | `number` | Per subject each day |
| `DailyQuota` | `totalCap` | `number` | All subjects each day |

### `std-data-import`

staged CSV import run, source-agnostic: upload → staged review → confirm → parse+map → handoff. UPLOAD_CSV opens a run and persists an ImportBatch row (status uploaded, fieldMappingJson recorded verbatim for provenance); once the batch row is persisted the atom parses the picked file's text with csv/parse and stages it itself with STAGE_ROWS, one JSON string per raw row (a host that parses elsewhere may still answer STAGE_ROWS directly), which the atom bulk-persists into import_rows against the batch id and presents as a staged review (row/error counts + Confirm/Discard). CONFIRM_IMPORT marks the batch confirmed, emits IMPORT_CONFIRMED { batchId, sourceName, rowCount }, and fetches the batch's staged rows; on fetch success the atom parses each rowJson via json/parse, remaps keys through the batch's mappingJson, and emits IMPORT_ROWS_PARSED { batchId, rows, failed } — the persist half is the CONSUMER organism's: it listens for IMPORT_ROWS_PARSED and persists the mapped rows into its own target entity (cross-atom persist into a consumer's entity is not expressible from here). This is deliberately the CSV-file path: the atom never calls a source service — sourceName/fieldMappingJson/targetEntity are consumer configs, and any persist failure marks the batch row failed and fires IMPORT_FAILED, never a silent swallow. Compose with std-import for the file-picker menu.

```clojure
uses DataImport from "std/behaviors/std-data-import"
```

Entity: `ImportBatch` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ImportRowRetention` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleDeleted`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |
| `DataImportLifecycle` | `UPLOAD_CSV`, `BATCH_CREATED`, `STAGE_ROWS`, `IMPORT_PERSIST_FAILED`, `IMPORT_STATUS_WRITE_FAILED`, `DISCARD_IMPORT`, `ROWS_STAGED`, `CONFIRM_IMPORT`, `IMPORT_ROWS_FETCHED`, `RESET`, `IMPORT_CONFIRMED`, `IMPORT_ROWS_PARSED` | `STAGE_ROWS`, `BATCH_CREATED`, `ROWS_STAGED`, `IMPORT_PERSIST_FAILED`, `IMPORT_STATUS_WRITE_FAILED`, `IMPORT_CONFIRMED`, `IMPORT_ROWS_FETCHED`, `IMPORT_ROWS_PARSED`, `IMPORT_FAILED` |
| `DataImportMark` | `MARK_IMPORTED`, `IMPORT_MARK_ROWS_FETCHED`, `IMPORT_ROWS_MARKED`, `IMPORT_MARK_FAILED` | `IMPORT_MARK_ROWS_FETCHED`, `IMPORT_ROWS_MARKED`, `IMPORT_MARKED`, `IMPORT_MARK_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ImportRowRetention` | `ageDays` | `number` | How old (in days) before a record is deleted? |
| `ImportRowRetention` | `dateField` | `string` | Which date field measures the record's age? |
| `ImportRowRetention` | `dryRun` | `boolean` | Run in dry-run mode (nothing deleted)? |
| `ImportRowRetention` | `enabled` | `boolean` | Delete old records in a status |
| `ImportRowRetention` | `fromStatus` | `string` | Delete aged records in which status? |
| `ImportRowRetention` | `statusField` | `string` | Which field holds the status the sweep matches? |
| `ImportRowRetention` | `targetEntity` | `entity` | Target entity |
| `DataImportLifecycle` | `epoch` | `instant` | Epoch |
| `DataImportLifecycle` | `fieldMappingJson` | `string` | Field mapping (JSON) |
| `DataImportLifecycle` | `maxRows` | `number` | Staged rows per import |
| `DataImportLifecycle` | `sourceName` | `string` | Source name |
| `DataImportLifecycle` | `targetEntity` | `string` | Target entity |
| `DataImportMark` | `maxRows` | `number` | Staged rows per import |
| `DataImportMark` | `stepOwner` | `string` |  |

### `std-drive`

Google Drive through the REST API (www.googleapis.com/drive/v3): list, fetch, upload, create folders and share. Reads and shares use the service account when its key is configured, else the user's refresh token; uploads and folders prefer the user's refresh token, then the service account. Both access tokens are minted by the host credential store (a jwt-bearer grant for the service account, a refresh_token grant for the user) and carried by two keyed HTTP clients, never by an event. Every call runs on its own row under its own key, so concurrent calls never share state. A request may carry a tag, the caller's own mark, which every answer to it carries back (empty when the caller gave none), so a caller tells its answers from another's. A failure answers DRIVE_FAILED with the provider's message.

```clojure
uses Drive from "std/behaviors/std-drive"
```

Entity: `DriveRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DriveSaKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `DriveSaHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DriveUserKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `DriveUserHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DriveRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `DriveClient` | `DRIVE_LIST_FILES`, `DRIVE_GET_FILE`, `DRIVE_SHARE_FILE`, `DRIVE_CREATE_FOLDER`, `DRIVE_UPLOAD_FILE`, `DRIVE_UPLOAD_SOURCE`, `DRIVE_UPLOAD_PART` | `DRIVE_FAILED`, `DRIVE_READY`, `DRIVE_UPLOAD_SOURCE`, `DRIVE_UPLOAD_PART` |
| `DriveCall` | `CALL_READY`, `DRIVE_ATTEMPT`, `DRIVE_DISPATCH`, `DRIVE_REPLIED`, `DRIVE_RETRY_DONE`, `DRIVE_REPLY_ERROR`, `DRIVE_GAVE_UP`, `DRIVE_REQUEST_FAILED`, `DRIVE_CONNECTED`, `DRIVE_CONNECT_FAILED`, `DRIVE_UNCONFIGURED`, `DRIVE_REFRESH_PROBED`, `DRIVE_PROBE_FAILED`, `DRIVE_NOT_CONFIGURED`, `DRIVE_FAIL`, `DRIVE_CLEAR` | `DRIVE_FILES_LISTED`, `DRIVE_FILE_FETCHED`, `DRIVE_FILE_UPLOADED`, `DRIVE_FOLDER_CREATED`, `DRIVE_FILE_SHARED`, `DRIVE_FAILED`, `DRIVE_SA_HTTP_SEND`, `DRIVE_USER_HTTP_SEND`, `DRIVE_RETRY_START`, `DRIVE_RETRY_FAILED`, `DRIVE_RETRY_CANCEL`, `DRIVE_DISPATCH`, `DRIVE_REPLY_ERROR`, `DRIVE_UNCONFIGURED`, `DRIVE_NOT_CONFIGURED`, `DRIVE_FAIL`, `DRIVE_CONNECTED`, `DRIVE_CONNECT_FAILED`, `DRIVE_REFRESH_PROBED`, `DRIVE_PROBE_FAILED`, `DRIVE_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DriveSaKeyed` | `stepOwner` | `string` |  |
| `DriveSaHttp` | `alpn` | `[string]` | ALPN |
| `DriveSaHttp` | `bodyMethods` | `[string]` | Body methods |
| `DriveSaHttp` | `chunkSizePattern` | `string` | Chunk size |
| `DriveSaHttp` | `credential` | `secret` | Credential |
| `DriveSaHttp` | `credentialEncode` | `string` | Credential encode |
| `DriveSaHttp` | `credentialHeader` | `string` | Credential header |
| `DriveSaHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `DriveSaHttp` | `credentialIn` | `string` | Credential placement |
| `DriveSaHttp` | `credentialName` | `string` | Credential name |
| `DriveSaHttp` | `credentialOptional` | `boolean` | Credential optional |
| `DriveSaHttp` | `credentialPrefix` | `string` | Credential prefix |
| `DriveSaHttp` | `credentialScope` | `string` | Credential scope |
| `DriveSaHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `DriveSaHttp` | `framingHeaders` | `[string]` | Framing headers |
| `DriveSaHttp` | `hexDigits` | `string` | Hex digits |
| `DriveSaHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `DriveSaHttp` | `keepAlive` | `boolean` | Keep the connection |
| `DriveSaHttp` | `lengthPattern` | `string` | Content length |
| `DriveSaHttp` | `maxBody` | `number` | Largest body |
| `DriveSaHttp` | `maxHead` | `number` | Largest head |
| `DriveSaHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `DriveSaHttp` | `pool` | `string` | Connection pool |
| `DriveSaHttp` | `poolUses` | `number` | Calls per pooled socket |
| `DriveSaHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `DriveSaHttp` | `recvBytes` | `number` | Read size |
| `DriveSaHttp` | `serverName` | `string` | Server name |
| `DriveSaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `DriveSaHttp` | `statusLinePattern` | `string` | Status line |
| `DriveSaHttp` | `stepOwner` | `string` |  |
| `DriveSaHttp` | `streams` | `[string]` | Streams |
| `DriveSaHttp` | `targetPattern` | `string` | Target |
| `DriveSaHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `DriveSaHttp` | `tokenPattern` | `string` | Token |
| `DriveSaHttp` | `valuePattern` | `string` | Header value |
| `DriveUserKeyed` | `stepOwner` | `string` |  |
| `DriveUserHttp` | `alpn` | `[string]` | ALPN |
| `DriveUserHttp` | `bodyMethods` | `[string]` | Body methods |
| `DriveUserHttp` | `chunkSizePattern` | `string` | Chunk size |
| `DriveUserHttp` | `credential` | `secret` | Credential |
| `DriveUserHttp` | `credentialEncode` | `string` | Credential encode |
| `DriveUserHttp` | `credentialHeader` | `string` | Credential header |
| `DriveUserHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `DriveUserHttp` | `credentialIn` | `string` | Credential placement |
| `DriveUserHttp` | `credentialName` | `string` | Credential name |
| `DriveUserHttp` | `credentialOptional` | `boolean` | Credential optional |
| `DriveUserHttp` | `credentialPrefix` | `string` | Credential prefix |
| `DriveUserHttp` | `credentialScope` | `string` | Credential scope |
| `DriveUserHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `DriveUserHttp` | `framingHeaders` | `[string]` | Framing headers |
| `DriveUserHttp` | `hexDigits` | `string` | Hex digits |
| `DriveUserHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `DriveUserHttp` | `keepAlive` | `boolean` | Keep the connection |
| `DriveUserHttp` | `lengthPattern` | `string` | Content length |
| `DriveUserHttp` | `maxBody` | `number` | Largest body |
| `DriveUserHttp` | `maxHead` | `number` | Largest head |
| `DriveUserHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `DriveUserHttp` | `pool` | `string` | Connection pool |
| `DriveUserHttp` | `poolUses` | `number` | Calls per pooled socket |
| `DriveUserHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `DriveUserHttp` | `recvBytes` | `number` | Read size |
| `DriveUserHttp` | `serverName` | `string` | Server name |
| `DriveUserHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `DriveUserHttp` | `statusLinePattern` | `string` | Status line |
| `DriveUserHttp` | `stepOwner` | `string` |  |
| `DriveUserHttp` | `streams` | `[string]` | Streams |
| `DriveUserHttp` | `targetPattern` | `string` | Target |
| `DriveUserHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `DriveUserHttp` | `tokenPattern` | `string` | Token |
| `DriveUserHttp` | `valuePattern` | `string` | Header value |
| `DriveRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `DriveRetry` | `maxAttempts` | `number` | Maximum attempts |
| `DriveRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `DriveRetry` | `multiplier` | `number` | Backoff multiplier |
| `DriveRetry` | `stepOwner` | `string` |  |
| `DriveClient` | `boundary` | `string` | Multipart boundary |
| `DriveClient` | `defaultFolderId` | `string` | Default folder id |
| `DriveCall` | `clientId` | `secret` | OAuth client id credential |
| `DriveCall` | `clientSecret` | `secret` | OAuth client secret credential |
| `DriveCall` | `refreshToken` | `secret` | User refresh-token credential |
| `DriveCall` | `saToken` | `secret` | Service-account token credential |
| `DriveCall` | `saTokenUrl` | `url` | Service-account token endpoint |
| `DriveCall` | `scope` | `string` | OAuth scope |
| `DriveCall` | `serviceAccountKey` | `secret` | Service-account key credential |
| `DriveCall` | `subject` | `string` | Delegated subject |
| `DriveCall` | `userToken` | `secret` | User token credential |
| `DriveCall` | `userTokenUrl` | `url` | User token endpoint |

### `std-feed-ranking`

pages a ranked feed from candidates the caller supplies; an optional call `key` on FEED_RANK comes back on FEED_RANKED and FEED_REJECTED (empty when none was sent). FEED_RANK sorts the due items (most overdue first), the frontier (unlearned, every prerequisite learned enough, by tier then sequence then name) and the explore items into three buckets, lifts the neighbours of liked items, skips hidden and already-served items, interleaves the buckets by the mix and answers one page with a cursor for the next.

```clojure
uses FeedRanking from "std/behaviors/std-feed-ranking"
```

Entity: `FeedRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FeedRanker` | `FEED_RANK`, `FeedPrepared` | `FEED_RANKED`, `FEED_REJECTED`, `FeedPrepared` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FeedRanker` | `defaultLimit` | `number` | Default page size |
| `FeedRanker` | `frontierLevel` | `number` | Frontier level |
| `FeedRanker` | `limitMax` | `number` | Largest page size |
| `FeedRanker` | `limitMin` | `number` | Smallest page size |
| `FeedRanker` | `mixExplore` | `number` | Explore items per round |
| `FeedRanker` | `mixFrontier` | `number` | Frontier items per round |
| `FeedRanker` | `mixReview` | `number` | Due items per round |
| `FeedRanker` | `prerequisiteLevel` | `number` | Prerequisite level |
| `FeedRanker` | `seenCooldownHours` | `number` | Seen cooldown in hours |

### `std-file-drop`

a directory other programs deliver files into. A delivery at the inbound hook file-drop (/api/hooks/file-drop) is the JSON `{ name, data }`: name is a relative path of letters, digits, `_`, `-` and `/` separated segments (no empty, `.` or `..` segment), data the file's bytes as standard base64. The file is written as <dir><name>.<extension> (the dir and extension knobs) and the hook answers 201 `{ path }`; a body that is not that JSON, or a name that is not that shape, answers 400 and writes nothing; a write the host refuses answers 500. Each written file is also reported as FILE_DROPPED { path }. Needs the fs write and create grants on the directory (`<dir>**`).

```clojure
uses FileDrop from "std/behaviors/std-file-drop"
```

Entity: `FileDropRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FileDrop` | `FILE_DELIVERED`, `DROP_DIR_READY`, `DROP_WRITTEN`, `DROP_WRITE_FAILED` | `FILE_DROP_ANSWERED`, `DROP_DIR_READY`, `DROP_WRITTEN`, `DROP_WRITE_FAILED`, `FILE_DROPPED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FileDrop` | `dir` | `string` | Directory |
| `FileDrop` | `extension` | `string` | File extension |

### `std-file-upload`

uploads one chosen file through object storage, split into a model and two views. FileUploadModel takes UPLOAD with the chosen files, emits STORAGE_UPLOAD with the first file, the configured bucket, access level and size limit, reports the storage answer (FILE_STORED, FILE_STORE_FAILED) as a toast and emits FILE_UPLOADED, and announces the phase (form or uploading) as FILE_UPLOAD_SCENE { scene }. FileUpload draws the scene on the web: the form slot (formTrait) or the uploading slot (uploadingTrait), nothing when headless. FileUploadRasm shows the Rasm kit nodes of the phase (formIds or uploadingIds) and hides the other's; Rasm has no file chooser, so UPLOAD is raised from the web form. Rebind linkedEntity and restate the storage client's STORAGE_UPLOADED and STORAGE_FAILED routes on the model.

```clojure
uses FileUpload from "std/behaviors/std-file-upload"
```

Entity: `UploadTarget` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FileUploadModel` | `UPLOAD`, `UPLOAD_KEY_DRAWN`, `UPLOAD_KEY_FAILED`, `FILE_STORED`, `FILE_STORE_FAILED` | `STORAGE_UPLOAD`, `UPLOAD_KEY_DRAWN`, `UPLOAD_KEY_FAILED`, `FILE_UPLOADED`, `FILE_UPLOAD_SCENE` |
| `FileUpload` | `FILE_UPLOAD_SCENE` | none |
| `FileUploadRasm` | `FILE_UPLOAD_SCENE` | `RASM_VISIBLE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FileUploadModel` | `acl` | `string` | Access |
| `FileUploadModel` | `bucket` | `string` | Bucket |
| `FileUploadModel` | `failedMessage` | `string` | Failed message |
| `FileUploadModel` | `keyPrefix` | `string` | Key prefix |
| `FileUploadModel` | `maxSize` | `number` | Max size |
| `FileUploadModel` | `randomKey` | `boolean` | Random key |
| `FileUploadModel` | `storedMessage` | `string` | Stored message |
| `FileUpload` | `formTrait` | `trait` | Form trait |
| `FileUpload` | `headless` | `boolean` | Headless |
| `FileUpload` | `uploadingTrait` | `trait` | Uploading trait |
| `FileUploadRasm` | `formIds` | `[string]` | Form ids |
| `FileUploadRasm` | `id` | `string` | Id |
| `FileUploadRasm` | `uploadingIds` | `[string]` | Uploading ids |

### `std-firestore`

a row-store driver over the Firestore REST API, the std twin of runtime/src/stores/firestore.rs (contract: spec/store/firestore.lolo). It answers the same typed row verbs as every RowStoreDriver (spec/store/row-store.lolo): ROW_READ, ROW_LIST, ROWS_QUERY and ROWS_WRITE in, ROW_FOUND, ROWS_LISTED, ROWS_PAGE, ROWS_IDS, ROWS_WRITTEN, STORE_UNSUPPORTED or STORE_FAILED out, each carrying the asked key. Layout: with a root document path (an even number of segments) rows live at <root>/entities/<key>/rows/<id>, with an empty root at the top-level collection <key>/<id>, where <key> is the collection the kernel names on the verb (the entity's declared [persistent: tbl], per entity type on a write) else the entity type name; a document holds the row's fields and its id and a read stamps the document name's id over it. Wire (POST <origin>/v1/projects/<project>/databases/<database>/documents<suffix>?$alt=json%3Benum-encoding=int, JSON in and out, Authorization Bearer): a read is :batchGet with documents [<document name>], a list is <parent>:runQuery with from [{collectionId}], a query is <parent>:runQuery with the structured query the plan builds, a count is <parent>:runAggregationQuery, a write batch is one transaction (:batchGet with newTransaction {readWrite: {}} over every touched document, then :commit with the net change and the transaction id). The parent path segments are URI-encoded. Values use Firestore's typed encoding: stringValue, integerValue (a decimal string, whole numbers below 2^63), doubleValue, booleanValue, nullValue, arrayValue ({} when empty), mapValue {fields}; timestampValue and referenceValue read back as text. Query push-down: == and the four range operators, member (IN, at most 30 values), hasElement (ARRAY_CONTAINS), all, and an any over one field and one leaf kind (IN or ARRAY_CONTAINS_ANY); an id comparison is a referenceValue on __name__. A not is pushed onto its leaves first (not all is any of the negations, not any is all of them, not == v is != v, not != v is == v, not == null is true, not != null is isNull, not isNull flips it, not of a constant is the other constant); a not left over a range, member, hasElement or contains declines (combinator-unsupported). The carried fields are the id, config.orderableFields and the order fields of the verb's index paths: every document holds them non-null. != of a scalar is NOT_EQUAL on a carried field and declines (leaf-unsupported) on any other, since Firestore skips documents lacking the field; != null and isNull false are IS_NOT_NULL; != of an array or object holds on every row; isNull true matches nothing on a carried field and declines on any other. NOT_EQUAL and IS_NOT_NULL are inequalities (the first sort is on their field) and a query holds at most one of them. Index paths: the kernel sends each entity's declared `@index` paths on every query and write verb (indexes); an orderBy path's field is orderable, and a nearest path (`@index { fields, nearest: { field, dimension } }`) declares a vector field; ROWS_ENSURE_INDEXES is answered without learning anything, since a driver ask runs on a fresh row. a write stores such a field as a Firestore vector (mapValue {__type__: "__vector__", value: arrayValue of doubleValue}), a read answers every Firestore vector as its numbers, and a nearest query over such a field is the plan's where plus findNearest (COSINE, limit k, distance in __orb_distance) with no orderBy, its rows ordered by distance then id with the distance field dropped and its total the rows returned; a nearest over any other field declines. The vector index itself is the deployment's (orb firestore-indexes). A query Firestore cannot run answers STORE_UNSUPPORTED with the plan's reason word (leaf-unsupported, combinator-unsupported, value-kind-unsupported, order-field, nearest) and so does a Firestore refusal with status FAILED_PRECONDITION or INVALID_ARGUMENT (the reason is that status); a query that can match nothing answers an empty page without a request. The total is settled from the window when it can be (a non-empty window that ended before its limit, an empty first page), else counted. Writes: every touched document is read inside the transaction, the ops run over those rows with the reference semantics (create on a taken id is duplicate-id, update or delete of a miss is not-found, a guard that does not hold is refused, an id-less create or upsert fails with 'create needs a string id' or 'upsert needs a string id'), an atomic batch that fails commits nothing and reports rolled-back for the earlier ops, a stop batch commits what was applied; only changed documents are written, deletes before sets per entity type. A commit that Firestore aborts (ABORTED) repeats the whole transaction from its read, at most config.transactionAttempts times, then STORE_FAILED 'the Firestore transaction kept aborting: <last error text>'. A rekey op is STORE_FAILED 'rekey is unsupported by this store' before any request. Failures: a non-2xx reply is STORE_FAILED with the reply text, a transport failure with the transport's error text, a 2xx reply that is not JSON 'Firestore answered an unreadable reply', a count reply with no result 'Firestore answered a count with no result'. A root with an odd number of segments is STORE_FAILED. Auth: config.auth token sends Bearer <the access-token credential>, service-account mints an RS256 service-account bearer through the http jwt-bearer auth (scope https://www.googleapis.com/auth/datastore, audience https://oauth2.googleapis.com/token, refreshed a minute before expiry), and metadata asks the credential store's metadata grant for the token of the account the process runs as, with the same scope and no key, renewed by the store when it expires). One request is in flight per frame: the store seam asks the driver in a frame keyed by the ask (EXEC-STORE-4), and orb validate refuses a trait outside the driver that emits a row verb (ORB_STORE_VERB_OUTSIDE_SEAM).

```clojure
uses Firestore from "std/behaviors/std-firestore"
```

Entity: `FirestoreFlight` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FirestoreHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `FirestoreHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `FirestoreTokenHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `FirestoreTokenHttp` | `HC_CLOSED`, `FS_TOKEN_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `FS_TOKEN_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `FS_TOKEN_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `FirestoreTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `RowStoreDriver` | `ROWS_ENSURE_INDEXES`, `ROW_READ`, `ROW_LIST`, `ROWS_QUERY`, `ROWS_WRITE`, `FS_ENV`, `FS_ENV_PROJECT`, `FS_ENV_DATABASE`, `FS_ENV_AUTH`, `FS_ENV_FAILED`, `FS_GO`, `FS_ROW_READ`, `FS_ROW_LIST`, `FS_ROWS_QUERY`, `FS_ROWS_WRITE`, `FS_SEND`, `FS_SA_DISPATCH`, `FS_SA_FAILED`, `FS_SA_CONNECTED`, `FS_SA_CONNECT_FAILED`, `FS_REPLIED`, `FS_UNREACHABLE`, `FS_ERRORED`, `FS_PARSED`, `FS_PLANNED`, `FS_PAGE`, `FS_BEGIN`, `FS_APPLY`, `FS_APPLIED` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `ROWS_INDEXES_ENSURED`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `FS_WIRE`, `FS_SEND`, `FS_ENV`, `FS_GO`, `FS_ROW_READ`, `FS_ROW_LIST`, `FS_ROWS_QUERY`, `FS_ROWS_WRITE`, `FS_PLANNED`, `FS_PARSED`, `FS_ERRORED`, `FS_BEGIN`, `FS_APPLY`, `FS_APPLIED`, `FS_PAGE`, `FS_TOKEN_SEND`, `FS_HTTP_SEND`, `FS_SA_DISPATCH`, `FS_SA_CONNECTED`, `FS_SA_CONNECT_FAILED`, `FS_UNREACHABLE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FirestoreHttp` | `alpn` | `[string]` | ALPN |
| `FirestoreHttp` | `bodyMethods` | `[string]` | Body methods |
| `FirestoreHttp` | `chunkSizePattern` | `string` | Chunk size |
| `FirestoreHttp` | `credential` | `secret` | Credential |
| `FirestoreHttp` | `credentialEncode` | `string` | Credential encode |
| `FirestoreHttp` | `credentialHeader` | `string` | Credential header |
| `FirestoreHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `FirestoreHttp` | `credentialIn` | `string` | Credential placement |
| `FirestoreHttp` | `credentialName` | `string` | Credential name |
| `FirestoreHttp` | `credentialOptional` | `boolean` | Credential optional |
| `FirestoreHttp` | `credentialPrefix` | `string` | Credential prefix |
| `FirestoreHttp` | `credentialScope` | `string` | Credential scope |
| `FirestoreHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `FirestoreHttp` | `framingHeaders` | `[string]` | Framing headers |
| `FirestoreHttp` | `hexDigits` | `string` | Hex digits |
| `FirestoreHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `FirestoreHttp` | `keepAlive` | `boolean` | Keep the connection |
| `FirestoreHttp` | `lengthPattern` | `string` | Content length |
| `FirestoreHttp` | `maxBody` | `number` | Largest body |
| `FirestoreHttp` | `maxHead` | `number` | Largest head |
| `FirestoreHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `FirestoreHttp` | `pool` | `string` | Connection pool |
| `FirestoreHttp` | `poolUses` | `number` | Calls per pooled socket |
| `FirestoreHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `FirestoreHttp` | `recvBytes` | `number` | Read size |
| `FirestoreHttp` | `serverName` | `string` | Server name |
| `FirestoreHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `FirestoreHttp` | `statusLinePattern` | `string` | Status line |
| `FirestoreHttp` | `stepOwner` | `string` |  |
| `FirestoreHttp` | `streams` | `[string]` | Streams |
| `FirestoreHttp` | `targetPattern` | `string` | Target |
| `FirestoreHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `FirestoreHttp` | `tokenPattern` | `string` | Token |
| `FirestoreHttp` | `valuePattern` | `string` | Header value |
| `FirestoreTokenHttp` | `alpn` | `[string]` | ALPN |
| `FirestoreTokenHttp` | `bodyMethods` | `[string]` | Body methods |
| `FirestoreTokenHttp` | `chunkSizePattern` | `string` | Chunk size |
| `FirestoreTokenHttp` | `credential` | `secret` | Credential |
| `FirestoreTokenHttp` | `credentialEncode` | `string` | Credential encode |
| `FirestoreTokenHttp` | `credentialHeader` | `string` | Credential header |
| `FirestoreTokenHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `FirestoreTokenHttp` | `credentialIn` | `string` | Credential placement |
| `FirestoreTokenHttp` | `credentialName` | `string` | Credential name |
| `FirestoreTokenHttp` | `credentialOptional` | `boolean` | Credential optional |
| `FirestoreTokenHttp` | `credentialPrefix` | `string` | Credential prefix |
| `FirestoreTokenHttp` | `credentialScope` | `string` | Credential scope |
| `FirestoreTokenHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `FirestoreTokenHttp` | `framingHeaders` | `[string]` | Framing headers |
| `FirestoreTokenHttp` | `hexDigits` | `string` | Hex digits |
| `FirestoreTokenHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `FirestoreTokenHttp` | `keepAlive` | `boolean` | Keep the connection |
| `FirestoreTokenHttp` | `lengthPattern` | `string` | Content length |
| `FirestoreTokenHttp` | `maxBody` | `number` | Largest body |
| `FirestoreTokenHttp` | `maxHead` | `number` | Largest head |
| `FirestoreTokenHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `FirestoreTokenHttp` | `pool` | `string` | Connection pool |
| `FirestoreTokenHttp` | `poolUses` | `number` | Calls per pooled socket |
| `FirestoreTokenHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `FirestoreTokenHttp` | `recvBytes` | `number` | Read size |
| `FirestoreTokenHttp` | `serverName` | `string` | Server name |
| `FirestoreTokenHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `FirestoreTokenHttp` | `statusLinePattern` | `string` | Status line |
| `FirestoreTokenHttp` | `stepOwner` | `string` |  |
| `FirestoreTokenHttp` | `streams` | `[string]` | Streams |
| `FirestoreTokenHttp` | `targetPattern` | `string` | Target |
| `FirestoreTokenHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `FirestoreTokenHttp` | `tokenPattern` | `string` | Token |
| `FirestoreTokenHttp` | `valuePattern` | `string` | Header value |
| `FirestoreTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `FirestoreTimeout` | `stepOwner` | `string` |  |
| `FirestoreTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `RowStoreDriver` | `auth` | `FirestoreAuth` | Authentication |
| `RowStoreDriver` | `databaseId` | `string` | Database id |
| `RowStoreDriver` | `fromEnv` | `boolean` | Settings from the environment |
| `RowStoreDriver` | `orderableFields` | `[string]` | Orderable fields |
| `RowStoreDriver` | `projectId` | `string` | Project id |
| `RowStoreDriver` | `queryCapabilities` | `QueryCapabilities` | Query capabilities |
| `RowStoreDriver` | `root` | `string` | Root document |
| `RowStoreDriver` | `scope` | `string` | Token scope |
| `RowStoreDriver` | `serviceAccountCredential` | `secret` | Service-account credential |
| `RowStoreDriver` | `serviceAccountTokenCredential` | `secret` | Service-account access token credential |
| `RowStoreDriver` | `stepOwner` | `string` |  |
| `RowStoreDriver` | `tokenUrl` | `url` | Token URL |
| `RowStoreDriver` | `transactionAttempts` | `number` | Transaction attempts |
| `RowStoreDriver` | `writeCapabilities` | `WriteCapabilities` | Write capabilities |

### `std-global-search`

cross-module federated search. Use when a user voices that one search box should query several modules at once (global search, search everything, unified search, cross-module search, federated search, search across records, omnisearch, one search box, aggregated results, grouped results). One SEARCH event fans out to every module key listed in the `modules` config (comma-separated, deterministic — no registry magic): the trait walks the parsed key list with an internal FAN_OUT_STEP sentinel and emits one scoped MODULE_SEARCH_REQUESTED { moduleKey, queryText, typeFilter, scopeClientId, scopePersonId, scopeFrom, scopeTo } -> external per key, so modules respond in parallel rather than in sequence. Modules answer with SEARCH_RESULTS { moduleKey, resultsJson }; each answer appends a SearchResultGroup to the entity, so the merged view stays grouped by module. A module that answers twice is counted once, a keyless answer is filed under the answering module's name, and every group records which behavior answered it. Client/person/date/type filters ride the typed `scopeClientId`, `scopePersonId`, `scopeFrom` and `scopeTo` fields (ISO dates, blank = no bound) — the atom never interprets them. Every query persists as a SearchQuery row (recent/saved searches) when `saveHistory` is on. The input is the mapped `search-input` type rendered inline with event renamed to SEARCH (the std-geosearch idiom); its native {searchTerm}/{value} payloads are bridged via default, so programmatic SEARCH { queryText, typeFilter, scopeClientId, scopePersonId, scopeFrom, scopeTo } emitters and the UI box drive the same arm. GlobalSearchRasm is the Rasm view: it drives the composer's std-rasm text field, state block and list (RASM_TEXTFIELD_SET, RASM_STATE_SET, RASM_VISIBLE, RASM_LIST_ROWS) from the scene and hands the submitted query and a pressed hit back.

```clojure
uses GlobalSearch from "std/behaviors/std-global-search"
```

Entity: `SearchQuery` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GlobalSearchModel` | `SEARCH`, `FAN_OUT_STEP`, `SEARCH_RESULTS`, `HIT_OPENED`, `QUERY_SAVED`, `QUERY_SAVE_FAILED` | `GLOBAL_SEARCH_SCENE`, `SEARCH`, `MODULE_SEARCH_REQUESTED`, `SEARCH_HIT_OPENED`, `GLOBAL_SEARCH_COMPLETED`, `QUERY_SAVED`, `QUERY_SAVE_FAILED`, `FAN_OUT_STEP` |
| `GlobalSearch` | `GLOBAL_SEARCH_SCENE`, `SEARCH`, `HIT_OPENED` | `SEARCH_SUBMITTED`, `HIT_PICKED` |
| `GlobalSearchRasm` | `GLOBAL_SEARCH_SCENE`, `SEARCH_FAILED`, `SEARCH_PAINT`, `SEARCH_ROW_PRESSED`, `SEARCH_QUERY_SUBMITTED` | `SEARCH_PAINT`, `RASM_VISIBLE`, `RASM_STATE_SET`, `RASM_TEXTFIELD_SET`, `RASM_LIST_ROWS`, `SEARCH_SUBMITTED`, `HIT_PICKED` |
| `GlobalSearchFromRoute` | none | `ROUTE_QUERY` |
| `GlobalSearchInlineTypographyRender1` | none | none |
| `GlobalSearchInlineSpinnerRender2` | none | none |
| `GlobalSearchInlineTypographyRender3` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GlobalSearchModel` | `modules` | `string` | Modules to search |
| `GlobalSearchModel` | `saveHistory` | `boolean` | Keep recent searches |
| `GlobalSearch` | `badgeLabels` | `Map<string,string>` | Hit tags |
| `GlobalSearch` | `breadcrumbs` | `[SearchCrumb]` | Header breadcrumbs |
| `GlobalSearch` | `helperText` | `string` | Line under the search box |
| `GlobalSearch` | `moduleLabels` | `Map<string,string>` | Group headings |
| `GlobalSearch` | `placeholder` | `string` | Search placeholder |
| `GlobalSearch` | `showHeader` | `boolean` | Show a results header |
| `GlobalSearch` | `showSearchBox` | `boolean` | Show the search box |
| `GlobalSearchRasm` | `badgeLabels` | `Map<string,string>` | Hit tags |
| `GlobalSearchRasm` | `fieldId` | `string` | Query field id |
| `GlobalSearchRasm` | `groups` | `[string]` | Group order |
| `GlobalSearchRasm` | `listId` | `string` | Hit list id |
| `GlobalSearchRasm` | `moduleLabels` | `Map<string,string>` | Group captions |
| `GlobalSearchRasm` | `owner` | `string` | Visibility owner |
| `GlobalSearchRasm` | `stateId` | `string` | State block id |
| `GlobalSearchInlineTypographyRender1` | `align` | `string` | Align |
| `GlobalSearchInlineTypographyRender1` | `ariaBusy` | `boolean` | Aria-busy |
| `GlobalSearchInlineTypographyRender1` | `ariaCurrent` | `string` | Aria-current |
| `GlobalSearchInlineTypographyRender1` | `ariaDescribedby` | `string` | Aria-describedby |
| `GlobalSearchInlineTypographyRender1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `GlobalSearchInlineTypographyRender1` | `ariaHidden` | `boolean` | Aria-hidden |
| `GlobalSearchInlineTypographyRender1` | `ariaLabel` | `string` | Aria-label |
| `GlobalSearchInlineTypographyRender1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `GlobalSearchInlineTypographyRender1` | `ariaLive` | `string` | Aria-live |
| `GlobalSearchInlineTypographyRender1` | `ariaPressed` | `string` | Aria-pressed |
| `GlobalSearchInlineTypographyRender1` | `ariaSelected` | `boolean` | Aria-selected |
| `GlobalSearchInlineTypographyRender1` | `asProp` | `string` | As |
| `GlobalSearchInlineTypographyRender1` | `children` | `node` | Children |
| `GlobalSearchInlineTypographyRender1` | `className` | `string` | Class Name |
| `GlobalSearchInlineTypographyRender1` | `color` | `string` | Color |
| `GlobalSearchInlineTypographyRender1` | `content` | `node` | Content |
| `GlobalSearchInlineTypographyRender1` | `dir` | `string` | Dir |
| `GlobalSearchInlineTypographyRender1` | `enter` | `string` | Enter |
| `GlobalSearchInlineTypographyRender1` | `enterDelay` | `number` | Enter Delay |
| `GlobalSearchInlineTypographyRender1` | `format` | `string` | Format |
| `GlobalSearchInlineTypographyRender1` | `lang` | `string` | Lang |
| `GlobalSearchInlineTypographyRender1` | `level` | `number` | Level |
| `GlobalSearchInlineTypographyRender1` | `overflow` | `string` | Overflow |
| `GlobalSearchInlineTypographyRender1` | `role` | `string` | Role |
| `GlobalSearchInlineTypographyRender1` | `size` | `string` | Size |
| `GlobalSearchInlineTypographyRender1` | `skeleton` | `string` | Skeleton |
| `GlobalSearchInlineTypographyRender1` | `style` | `Map<string,string>` | Style |
| `GlobalSearchInlineTypographyRender1` | `tabIndex` | `number` | Tab Index |
| `GlobalSearchInlineTypographyRender1` | `truncate` | `boolean` | Truncate |
| `GlobalSearchInlineTypographyRender1` | `variant` | `string` | Variant |
| `GlobalSearchInlineTypographyRender1` | `weight` | `string` | Weight |
| `GlobalSearchInlineSpinnerRender2` | `ariaBusy` | `boolean` | Aria-busy |
| `GlobalSearchInlineSpinnerRender2` | `ariaCurrent` | `string` | Aria-current |
| `GlobalSearchInlineSpinnerRender2` | `ariaDescribedby` | `string` | Aria-describedby |
| `GlobalSearchInlineSpinnerRender2` | `ariaExpanded` | `boolean` | Aria-expanded |
| `GlobalSearchInlineSpinnerRender2` | `ariaHidden` | `boolean` | Aria-hidden |
| `GlobalSearchInlineSpinnerRender2` | `ariaLabel` | `string` | Aria-label |
| `GlobalSearchInlineSpinnerRender2` | `ariaLabelledby` | `string` | Aria-labelledby |
| `GlobalSearchInlineSpinnerRender2` | `ariaLive` | `string` | Aria-live |
| `GlobalSearchInlineSpinnerRender2` | `ariaPressed` | `string` | Aria-pressed |
| `GlobalSearchInlineSpinnerRender2` | `ariaSelected` | `boolean` | Aria-selected |
| `GlobalSearchInlineSpinnerRender2` | `className` | `string` | Class Name |
| `GlobalSearchInlineSpinnerRender2` | `dir` | `string` | Dir |
| `GlobalSearchInlineSpinnerRender2` | `enter` | `string` | Enter |
| `GlobalSearchInlineSpinnerRender2` | `enterDelay` | `number` | Enter Delay |
| `GlobalSearchInlineSpinnerRender2` | `lang` | `string` | Lang |
| `GlobalSearchInlineSpinnerRender2` | `overlay` | `boolean` | Overlay |
| `GlobalSearchInlineSpinnerRender2` | `role` | `string` | Role |
| `GlobalSearchInlineSpinnerRender2` | `size` | `string` | Size |
| `GlobalSearchInlineSpinnerRender2` | `skeleton` | `string` | Skeleton |
| `GlobalSearchInlineSpinnerRender2` | `tabIndex` | `number` | Tab Index |
| `GlobalSearchInlineTypographyRender3` | `align` | `string` | Align |
| `GlobalSearchInlineTypographyRender3` | `ariaBusy` | `boolean` | Aria-busy |
| `GlobalSearchInlineTypographyRender3` | `ariaCurrent` | `string` | Aria-current |
| `GlobalSearchInlineTypographyRender3` | `ariaDescribedby` | `string` | Aria-describedby |
| `GlobalSearchInlineTypographyRender3` | `ariaExpanded` | `boolean` | Aria-expanded |
| `GlobalSearchInlineTypographyRender3` | `ariaHidden` | `boolean` | Aria-hidden |
| `GlobalSearchInlineTypographyRender3` | `ariaLabel` | `string` | Aria-label |
| `GlobalSearchInlineTypographyRender3` | `ariaLabelledby` | `string` | Aria-labelledby |
| `GlobalSearchInlineTypographyRender3` | `ariaLive` | `string` | Aria-live |
| `GlobalSearchInlineTypographyRender3` | `ariaPressed` | `string` | Aria-pressed |
| `GlobalSearchInlineTypographyRender3` | `ariaSelected` | `boolean` | Aria-selected |
| `GlobalSearchInlineTypographyRender3` | `asProp` | `string` | As |
| `GlobalSearchInlineTypographyRender3` | `children` | `node` | Children |
| `GlobalSearchInlineTypographyRender3` | `className` | `string` | Class Name |
| `GlobalSearchInlineTypographyRender3` | `color` | `string` | Color |
| `GlobalSearchInlineTypographyRender3` | `content` | `node` | Content |
| `GlobalSearchInlineTypographyRender3` | `dir` | `string` | Dir |
| `GlobalSearchInlineTypographyRender3` | `enter` | `string` | Enter |
| `GlobalSearchInlineTypographyRender3` | `enterDelay` | `number` | Enter Delay |
| `GlobalSearchInlineTypographyRender3` | `format` | `string` | Format |
| `GlobalSearchInlineTypographyRender3` | `lang` | `string` | Lang |
| `GlobalSearchInlineTypographyRender3` | `level` | `number` | Level |
| `GlobalSearchInlineTypographyRender3` | `overflow` | `string` | Overflow |
| `GlobalSearchInlineTypographyRender3` | `role` | `string` | Role |
| `GlobalSearchInlineTypographyRender3` | `size` | `string` | Size |
| `GlobalSearchInlineTypographyRender3` | `skeleton` | `string` | Skeleton |
| `GlobalSearchInlineTypographyRender3` | `style` | `Map<string,string>` | Style |
| `GlobalSearchInlineTypographyRender3` | `tabIndex` | `number` | Tab Index |
| `GlobalSearchInlineTypographyRender3` | `truncate` | `boolean` | Truncate |
| `GlobalSearchInlineTypographyRender3` | `variant` | `string` | Variant |
| `GlobalSearchInlineTypographyRender3` | `weight` | `string` | Weight |

### `std-graph`

a generic typed node and edge graph with CRUD and traversal. Rows are keyed by graph. Node types and edge types are config vocabularies. Edges of the order types mean the source depends on the target; every write of such an edge recomputes each node's depth and dependency closure with one Kahn pass and stores them on the node, so reads stay plain fetches. GRAPH_REACH answers descendants or ancestors and GRAPH_ORDER answers the topological order and any cycle.

```clojure
uses Graph from "std/behaviors/std-graph"
```

Entity: `GraphNode` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GraphStore` | `GRAPH_ADD_NODE`, `GRAPH_UPDATE_NODE`, `GRAPH_ADD_EDGE`, `GRAPH_REMOVE_EDGE`, `GRAPH_REMOVE_NODE`, `GRAPH_APPLY`, `GRAPH_RECOMPUTE`, `GRAPH_ORDER`, `GRAPH_REACH`, `GraphNodesLoaded`, `GraphFailed`, `GraphEdgesLoaded`, `GraphComputed`, `GraphWritten`, `GraphBatchWritten` | `GRAPH_WRITTEN`, `GRAPH_APPLIED`, `GRAPH_REJECTED`, `GRAPH_FAILED`, `GRAPH_REACHED`, `GRAPH_ORDERED`, `GraphNodesLoaded`, `GraphEdgesLoaded`, `GraphComputed`, `GraphWritten`, `GraphBatchWritten`, `GraphFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GraphStore` | `edgeTypes` | `[string]` | Edge types |
| `GraphStore` | `maxEdges` | `number` | Edges per graph |
| `GraphStore` | `maxNodes` | `number` | Nodes per graph |
| `GraphStore` | `nodeTypes` | `[string]` | Node types |
| `GraphStore` | `orderEdgeTypes` | `[string]` | Order edge types |

### `std-knowledge-base`

an embedded knowledge base over chunk rows. A source document of a caller-declared kind is added page by page with KB_ADD: each page is cut with the paragraph chunker, the chunks are stored as KbChunk rows with their source, page, fetch time and sha256, and the meaning index embeds them. Re-adding a document with the same sha256 changes nothing; a changed sha256 replaces that document's chunks. KB_SEARCH answers the nearest chunks with their source, page and score, optionally limited to some kinds. KB_LIST answers every chunk of the asked kinds in document, page and chunk order, or fails when there are more than the store reads; KB_REMOVE deletes a document's chunks; KB_REINDEX re-embeds every chunk of a knowledge base with the current embedding model, leaving the rows in place when the index fails, so a composer whose rows were embedded by an older model makes them searchable again. KB_ASK searches, then asks the grounded answer step with those chunks as passages and maps each cited passage back to its document, source and page. Embeddings and answers go through the configured provider (OpenRouter by default). The document kinds a caller indexes are its vocabulary: it retypes `kind` and sets KbIndex `indexedTypes` at its call site.

```clojure
uses KnowledgeBase from "std/behaviors/std-knowledge-base"
```

Entity: `KbChunk` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `KbChunkParagraph` | `CHUNK` | `PAGE_CHUNKED`, `PAGE_REFUSED` |
| `KbIndexLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `KbEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `SEMIDX_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `KbEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `KbEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `KbIndex` | `SEMANTIC_INDEX`, `SEMANTIC_CANONICAL`, `SEMANTIC_SEARCH`, `SEMANTIC_PAIRS`, `SemanticEmbedded`, `SemanticEmbedFailed`, `SemanticStoreFailed`, `SemanticPendingLoaded`, `SemanticPendingDeleted`, `SemanticStage`, `SemanticStaged`, `SemanticPendingFailed`, `SEMANTIC_PREPARE`, `SemanticResume`, `SemanticPairsReady`, `SemanticCanonicalNext`, `SemanticWritten`, `SemanticFetched` | `KB_LLM_EMBED`, `SEMANTIC_INDEXED`, `SEMANTIC_RESULTS`, `SEMANTIC_CANONICAL_RESOLVED`, `SEMANTIC_PAIRS_RESULT`, `SEMANTIC_FAILED`, `SEMANTIC_REJECTED`, `SemanticStage`, `SemanticPairsReady`, `SemanticStaged`, `SemanticPendingFailed`, `SemanticPendingLoaded`, `SemanticPendingDeleted`, `SemanticResume`, `SEMANTIC_PREPARE`, `SemanticCanonicalNext`, `SemanticWritten`, `SemanticFetched`, `SemanticStoreFailed` |
| `KbGroundedLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `KbGroundedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `KbGroundedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `KbGroundedRun` | `GROUNDED_ASK`, `GROUNDED_REPLY`, `GROUNDED_CALL_FAILED`, `RESET` | `KB_LLM_GENERATE`, `GROUNDED_ANSWERED`, `GROUNDED_FAILED` |
| `KbStore` | `KB_LOOKUP`, `LookupFetched`, `KB_CLEAR`, `ClearDone`, `KB_WRITE`, `WriteDone`, `KB_FETCH`, `IdsFetched`, `KB_LIST_ROWS`, `ListFetched`, `KB_REINDEX_ROWS`, `ReindexFetched`, `StoreFailed` | `KB_LOOKED_UP`, `KB_CLEARED`, `KB_WRITTEN`, `KB_FETCHED`, `KB_LISTED_ROWS`, `KB_REINDEX_FETCHED`, `KB_STORE_FAILED`, `LookupFetched`, `IdsFetched`, `ListFetched`, `ReindexFetched`, `ClearDone`, `WriteDone`, `StoreFailed` |
| `KbCoordinator` | `KB_ADD`, `KB_SEARCH`, `KB_LIST`, `KB_REMOVE`, `KB_ASK`, `KB_REINDEX`, `KB_DEQUEUE`, `KB_LOOKED_UP`, `KB_STORE_FAILED`, `TIMEOUT`, `KB_CLEARED`, `ChunkNext`, `PageChunked`, `PageRefused`, `KB_WRITTEN`, `SEMANTIC_INDEXED`, `SEMANTIC_FAILED`, `SEMANTIC_REJECTED`, `SEMANTIC_RESULTS`, `KB_FETCHED`, `GROUNDED_ANSWERED`, `GROUNDED_FAILED`, `KB_LISTED_ROWS`, `KB_REINDEX_FETCHED` | `KB_ADDED`, `KB_DEQUEUE`, `KB_FAILED`, `KB_HITS`, `KB_ANSWERED`, `KB_LISTED`, `KB_REMOVED`, `KB_REINDEXED`, `KB_LIST_ROWS`, `KB_REINDEX_ROWS`, `CHUNK_PAGE`, `KB_LOOKUP`, `KB_CLEAR`, `KB_WRITE`, `KB_FETCH`, `SEMANTIC_INDEX`, `SEMANTIC_SEARCH`, `GROUNDED_ASK`, `RESET`, `ChunkNext`, `TIMEOUT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `KbChunkParagraph` | `chunkSize` | `int` | Chunk size |
| `KbChunkParagraph` | `minChunkSize` | `int` | Minimum chunk size |
| `KbChunkParagraph` | `overlap` | `int` | Overlap |
| `KbChunkParagraph` | `paragraphDelimiter` | `string` | Paragraph delimiter |
| `KbChunkParagraph` | `sentenceDelimiters` | `[string]` | Sentence delimiters |
| `KbChunkParagraph` | `strategy` | `string` | Strategy |
| `KbIndexLlm` | `basePath` | `string` | Chat base path |
| `KbIndexLlm` | `cache` | `boolean` | Response cache |
| `KbIndexLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `KbIndexLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `KbIndexLlm` | `contextReserve` | `number` | Room for the next call |
| `KbIndexLlm` | `contextTokens` | `number` | Context size |
| `KbIndexLlm` | `embedBasePath` | `string` | Embeddings base path |
| `KbIndexLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `KbIndexLlm` | `embedModel` | `string` | Embedding model |
| `KbIndexLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `KbIndexLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `KbIndexLlm` | `firstToolChoice` | `string` | First tool call |
| `KbIndexLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `KbIndexLlm` | `model` | `string` | Default chat model |
| `KbIndexLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `KbIndexLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `KbIndexLlm` | `providerOrder` | `[string]` | Provider order |
| `KbIndexLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `KbIndexLlm` | `providerSort` | `string` | Provider sort |
| `KbIndexLlm` | `reasoning` | `string` | Reasoning switch |
| `KbIndexLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `KbIndexLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `KbIndexLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `KbIndexLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `KbEmbedWait` | `delayMs` | `number` | Delay (ms) |
| `KbEmbedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `KbEmbedRequest` | `bytesType` | `string` | Bytes content type |
| `KbEmbedRequest` | `formEncoding` | `string` | Form encoding |
| `KbEmbedRequest` | `formType` | `string` | Form content type |
| `KbEmbedRequest` | `hostEnv` | `string` | Host variable |
| `KbEmbedRequest` | `jsonType` | `string` | JSON content type |
| `KbEmbedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `KbEmbedRequest` | `nextMarkers` | `[string]` | Next markers |
| `KbEmbedRequest` | `paginations` | `[string]` | Paginations |
| `KbEmbedRequest` | `portEnv` | `string` | Port variable |
| `KbEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `KbEmbedRequest` | `textType` | `string` | Text content type |
| `KbEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `KbEmbedRequest` | `tlsEnv` | `string` | TLS variable |
| `KbEmbedHttp` | `alpn` | `[string]` | ALPN |
| `KbEmbedHttp` | `bodyMethods` | `[string]` | Body methods |
| `KbEmbedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `KbEmbedHttp` | `credential` | `secret` | Credential |
| `KbEmbedHttp` | `credentialEncode` | `string` | Credential encode |
| `KbEmbedHttp` | `credentialHeader` | `string` | Credential header |
| `KbEmbedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `KbEmbedHttp` | `credentialIn` | `string` | Credential placement |
| `KbEmbedHttp` | `credentialName` | `string` | Credential name |
| `KbEmbedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `KbEmbedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `KbEmbedHttp` | `credentialScope` | `string` | Credential scope |
| `KbEmbedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `KbEmbedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `KbEmbedHttp` | `hexDigits` | `string` | Hex digits |
| `KbEmbedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `KbEmbedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `KbEmbedHttp` | `lengthPattern` | `string` | Content length |
| `KbEmbedHttp` | `maxBody` | `number` | Largest body |
| `KbEmbedHttp` | `maxHead` | `number` | Largest head |
| `KbEmbedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `KbEmbedHttp` | `pool` | `string` | Connection pool |
| `KbEmbedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `KbEmbedHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `KbEmbedHttp` | `recvBytes` | `number` | Read size |
| `KbEmbedHttp` | `serverName` | `string` | Server name |
| `KbEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `KbEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `KbEmbedHttp` | `stepOwner` | `string` |  |
| `KbEmbedHttp` | `streams` | `[string]` | Streams |
| `KbEmbedHttp` | `targetPattern` | `string` | Target |
| `KbEmbedHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `KbEmbedHttp` | `tokenPattern` | `string` | Token |
| `KbEmbedHttp` | `valuePattern` | `string` | Header value |
| `KbIndex` | `canonicalMaxRows` | `number` | Canonical candidate cap |
| `KbIndex` | `canonicalNearest` | `boolean` | Canonical by nearest |
| `KbIndex` | `canonicalThreshold` | `number` | Canonical adoption threshold |
| `KbIndex` | `canonicalTypes` | `[string]` | Canonical node types |
| `KbIndex` | `indexedTypes` | `[string]` | Indexed node types |
| `KbIndex` | `maxK` | `number` | Largest search |
| `KbIndex` | `pairFloor` | `number` | Pair score floor |
| `KbIndex` | `partKeys` | `[[string]]` | Recipe part keys |
| `KbIndex` | `partKinds` | `[std-semantic-index::SemanticPartKind]` | Recipe part kinds |
| `KbIndex` | `partLabels` | `[string]` | Recipe part labels |
| `KbIndex` | `pieceChars` | `number` | Longest text sent as one piece |
| `KbIndex` | `searchFloor` | `number` | Search score floor |
| `KbIndex` | `searchK` | `number` | Search results wanted |
| `KbIndex` | `writeBatchMax` | `number` | Rows per vector write |
| `KbGroundedLlm` | `basePath` | `string` | Chat base path |
| `KbGroundedLlm` | `cache` | `boolean` | Response cache |
| `KbGroundedLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `KbGroundedLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `KbGroundedLlm` | `contextReserve` | `number` | Room for the next call |
| `KbGroundedLlm` | `contextTokens` | `number` | Context size |
| `KbGroundedLlm` | `embedBasePath` | `string` | Embeddings base path |
| `KbGroundedLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `KbGroundedLlm` | `embedModel` | `string` | Embedding model |
| `KbGroundedLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `KbGroundedLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `KbGroundedLlm` | `firstToolChoice` | `string` | First tool call |
| `KbGroundedLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `KbGroundedLlm` | `model` | `string` | Default chat model |
| `KbGroundedLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `KbGroundedLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `KbGroundedLlm` | `providerOrder` | `[string]` | Provider order |
| `KbGroundedLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `KbGroundedLlm` | `providerSort` | `string` | Provider sort |
| `KbGroundedLlm` | `reasoning` | `string` | Reasoning switch |
| `KbGroundedLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `KbGroundedLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `KbGroundedLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `KbGroundedLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `KbGroundedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `KbGroundedRequest` | `bytesType` | `string` | Bytes content type |
| `KbGroundedRequest` | `formEncoding` | `string` | Form encoding |
| `KbGroundedRequest` | `formType` | `string` | Form content type |
| `KbGroundedRequest` | `hostEnv` | `string` | Host variable |
| `KbGroundedRequest` | `jsonType` | `string` | JSON content type |
| `KbGroundedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `KbGroundedRequest` | `nextMarkers` | `[string]` | Next markers |
| `KbGroundedRequest` | `paginations` | `[string]` | Paginations |
| `KbGroundedRequest` | `portEnv` | `string` | Port variable |
| `KbGroundedRequest` | `queryEncoding` | `string` | Query encoding |
| `KbGroundedRequest` | `textType` | `string` | Text content type |
| `KbGroundedRequest` | `timeoutMs` | `number` | Request timeout |
| `KbGroundedRequest` | `tlsEnv` | `string` | TLS variable |
| `KbGroundedHttp` | `alpn` | `[string]` | ALPN |
| `KbGroundedHttp` | `bodyMethods` | `[string]` | Body methods |
| `KbGroundedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `KbGroundedHttp` | `credential` | `secret` | Credential |
| `KbGroundedHttp` | `credentialEncode` | `string` | Credential encode |
| `KbGroundedHttp` | `credentialHeader` | `string` | Credential header |
| `KbGroundedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `KbGroundedHttp` | `credentialIn` | `string` | Credential placement |
| `KbGroundedHttp` | `credentialName` | `string` | Credential name |
| `KbGroundedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `KbGroundedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `KbGroundedHttp` | `credentialScope` | `string` | Credential scope |
| `KbGroundedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `KbGroundedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `KbGroundedHttp` | `hexDigits` | `string` | Hex digits |
| `KbGroundedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `KbGroundedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `KbGroundedHttp` | `lengthPattern` | `string` | Content length |
| `KbGroundedHttp` | `maxBody` | `number` | Largest body |
| `KbGroundedHttp` | `maxHead` | `number` | Largest head |
| `KbGroundedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `KbGroundedHttp` | `pool` | `string` | Connection pool |
| `KbGroundedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `KbGroundedHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `KbGroundedHttp` | `recvBytes` | `number` | Read size |
| `KbGroundedHttp` | `serverName` | `string` | Server name |
| `KbGroundedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `KbGroundedHttp` | `statusLinePattern` | `string` | Status line |
| `KbGroundedHttp` | `stepOwner` | `string` |  |
| `KbGroundedHttp` | `streams` | `[string]` | Streams |
| `KbGroundedHttp` | `targetPattern` | `string` | Target |
| `KbGroundedHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `KbGroundedHttp` | `tokenPattern` | `string` | Token |
| `KbGroundedHttp` | `valuePattern` | `string` | Header value |
| `KbGroundedRun` | `instructions` | `string` | Instructions |
| `KbGroundedRun` | `maxPassages` | `int` | Max passages |
| `KbGroundedRun` | `maxTokens` | `number` | Max tokens |
| `KbGroundedRun` | `model` | `string` | Model |
| `KbGroundedRun` | `refusalText` | `string` | Refusal text |
| `KbGroundedRun` | `temperature` | `number` | Temperature |
| `KbStore` | `maxChunks` | `number` | Most chunks |
| `KbStore` | `writeBatchMax` | `number` | Rows per write |
| `KbCoordinator` | `askK` | `number` | Question passages |
| `KbCoordinator` | `graphId` | `string` | Knowledge base id |
| `KbCoordinator` | `kinds` | `[string]` | Searched kinds |
| `KbCoordinator` | `noPassagesAnswer` | `string` | No passages answer |
| `KbCoordinator` | `searchFloor` | `number` | Search floor |
| `KbCoordinator` | `searchK` | `number` | Search results |
| `KbCoordinator` | `timeoutMessage` | `string` | Timeout message |

### `std-kv-prefetch`

keeps a device's copy of a list of records in its kv store (IndexedDB in a browser), fetched in the background one at a time. The call site hands it the records it wants (WANTED { items }, each an id and a version, in the order to fetch them); it fetches only those whose kept version differs (FETCH { id }), keeps each answer (FETCHED { id, value }) under its id with its version in an index, and skips a record whose fetch fails so the next WANTED retries it. A newer WANTED replaces the records still waiting; config.limit caps how many it keeps; CLEAR (sign-out) empties the store. While a page is open and nothing is being fetched, it asks the call site again every refreshMs (REFRESH), so a record changed elsewhere is fetched in the background; offline, the ask fails and the next refresh tries again.

```clojure
uses KvPrefetch from "std/behaviors/std-kv-prefetch"
```

Entity: `KvPrefetchRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `KvPrefetch` | `WANTED`, `CLEAR`, `REFRESH_DUE`, `INDEX_READ`, `INDEX_MISSED`, `PrefetchStep`, `FETCHED`, `FETCH_FAILED`, `KEPT`, `KEEP_FAILED`, `INDEX_KEPT`, `INDEX_KEEP_FAILED`, `CLEAR_LISTED`, `CLEAR_DONE` | `FETCH`, `REFRESH`, `REFRESH_DUE`, `PrefetchStep` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `KvPrefetch` | `indexKey` | `string` | Index key |
| `KvPrefetch` | `limit` | `number` | Most records |
| `KvPrefetch` | `refreshMs` | `number` | Refresh every (ms) |
| `KvPrefetch` | `store` | `string` | Store |

### `std-migration-adapter-asana`

the Asana project-export adapter of a migration run. Each fetched document is Asana's JSON project export: a bare task array, or an object { data: [...], name } whose name titles the project. The project becomes a folder unit (titled with the export name, or the document ref when it has none, carrying the top-level task count); each task becomes a root unit under it and each subtask, at any depth, a section unit under its parent task, carrying the notes as content and source, completed, dueOn, assignee and section as metadata. Units come out in document order, a task before its subtasks. A task with no name, subtasks included, is left out of the units and ledgered in skipped with the reason. A document that is not a task array or a data object fails the whole run with MIGRATION_SOURCE_UNREADABLE. Answers std-migration-job's MIGRATION_EXTRACT when the profile's adapter is asana.

```clojure
uses MigrationAdapterAsana from "std/behaviors/std-migration-adapter-asana"
```

Entity: `MigrationAdapterAsanaRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MigrationAdapterAsana` | `MIGRATION_EXTRACT`, `ASANA_PARSED`, `ASANA_STEP` | `ASANA_PARSED`, `ASANA_STEP`, `MIGRATION_EXTRACTED`, `MIGRATION_SOURCE_UNREADABLE` |

### `std-migration-adapter-clockify`

the Clockify report-export adapter of a migration run. Each fetched document is Clockify's detailed-report JSON: a bare entry array, or an object holding the entries under timeentries (or timeEntries). Entries group under one folder unit per project, created just before the project's first entry (an entry with no project name groups under '(no project)'); each entry becomes a root unit titled with its description ('(no description)' when blank), nested under its project folder, and carrying start, end, duration (as text), user, client and billable. An entry without timeInterval.start is left out of the units and ledgered in skipped with the reason. A document that is not a JSON entry array or timeentries object fails the whole run with MIGRATION_SOURCE_UNREADABLE. Answers std-migration-job's MIGRATION_EXTRACT when the profile's adapter is clockify.

```clojure
uses MigrationAdapterClockify from "std/behaviors/std-migration-adapter-clockify"
```

Entity: `MigrationAdapterClockifyRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MigrationAdapterClockify` | `MIGRATION_EXTRACT`, `CLOCKIFY_PARSED` | `CLOCKIFY_PARSED`, `MIGRATION_EXTRACTED`, `MIGRATION_SOURCE_UNREADABLE` |

### `std-migration-adapter-firestore`

the Firestore REST source adapter of a migration run. Each fetched document of the job carries a Firestore document resource name (projects/p/databases/(default)/documents/users/u/knowledgeGraphs/g); the adapter reads every document with a bearer-authenticated GET on sourceOrigin and decodes the typed values. A recipe, chosen by the profile's adapter id, names what the documents yield: the document itself as one unit (documentUnit, kind documentKind), each entry of a nodes map as one unit of the kind its node type names (nodeKinds; a node kind with requires makes a unit only of a node carrying a non-null value in at least one of those slots), and each entry of a relationships list as one unit of edgeKind. A scalar field becomes a metadata slot of the same name; a map or list field becomes the slot of the same name holding the Firestore value as JSON text, and the slot composite lists those names as JSON text. A node adds nodeId, nodeType and its own scalar fields as node_<field>; every unit carries documentId and documentPath. A relationship whose source or target is not an emitted node of its document is ledgered in skipped. A document that cannot be read is ledgered in skipped, or fails the run with MIGRATION_SOURCE_UNREADABLE when it is the only one. Answers std-migration-job's MIGRATION_EXTRACT when a recipe carries the profile's adapter.

```clojure
uses MigrationAdapterFirestore from "std/behaviors/std-migration-adapter-firestore"
```

Entity: `MigrationAdapterFirestoreRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MigrationAdapterFirestore` | `MIGRATION_EXTRACT`, `FIRESTORE_NEXT`, `FIRESTORE_REPLIED`, `FIRESTORE_UNREACHABLE`, `FIRESTORE_BUILT` | `FIRESTORE_NEXT`, `FIRESTORE_HTTP_SEND`, `FIRESTORE_UNREACHABLE`, `FIRESTORE_BUILT`, `MIGRATION_EXTRACTED`, `MIGRATION_SOURCE_UNREADABLE` |
| `MigrationAdapterFirestoreHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `MigrationAdapterFirestoreHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `MigrationAdapterFirestoreTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MigrationAdapterFirestore` | `recipes` | `[FirestoreRecipe]` | Recipes |
| `MigrationAdapterFirestore` | `sourceOrigin` | `url` | Source origin |
| `MigrationAdapterFirestoreHttp` | `alpn` | `[string]` | ALPN |
| `MigrationAdapterFirestoreHttp` | `bodyMethods` | `[string]` | Body methods |
| `MigrationAdapterFirestoreHttp` | `chunkSizePattern` | `string` | Chunk size |
| `MigrationAdapterFirestoreHttp` | `credential` | `secret` | Credential |
| `MigrationAdapterFirestoreHttp` | `credentialEncode` | `string` | Credential encode |
| `MigrationAdapterFirestoreHttp` | `credentialHeader` | `string` | Credential header |
| `MigrationAdapterFirestoreHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `MigrationAdapterFirestoreHttp` | `credentialIn` | `string` | Credential placement |
| `MigrationAdapterFirestoreHttp` | `credentialName` | `string` | Credential name |
| `MigrationAdapterFirestoreHttp` | `credentialOptional` | `boolean` | Credential optional |
| `MigrationAdapterFirestoreHttp` | `credentialPrefix` | `string` | Credential prefix |
| `MigrationAdapterFirestoreHttp` | `credentialScope` | `string` | Credential scope |
| `MigrationAdapterFirestoreHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `MigrationAdapterFirestoreHttp` | `framingHeaders` | `[string]` | Framing headers |
| `MigrationAdapterFirestoreHttp` | `hexDigits` | `string` | Hex digits |
| `MigrationAdapterFirestoreHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `MigrationAdapterFirestoreHttp` | `keepAlive` | `boolean` | Keep the connection |
| `MigrationAdapterFirestoreHttp` | `lengthPattern` | `string` | Content length |
| `MigrationAdapterFirestoreHttp` | `maxBody` | `number` | Largest body |
| `MigrationAdapterFirestoreHttp` | `maxHead` | `number` | Largest head |
| `MigrationAdapterFirestoreHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `MigrationAdapterFirestoreHttp` | `pool` | `string` | Connection pool |
| `MigrationAdapterFirestoreHttp` | `poolUses` | `number` | Calls per pooled socket |
| `MigrationAdapterFirestoreHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `MigrationAdapterFirestoreHttp` | `recvBytes` | `number` | Read size |
| `MigrationAdapterFirestoreHttp` | `serverName` | `string` | Server name |
| `MigrationAdapterFirestoreHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `MigrationAdapterFirestoreHttp` | `statusLinePattern` | `string` | Status line |
| `MigrationAdapterFirestoreHttp` | `stepOwner` | `string` |  |
| `MigrationAdapterFirestoreHttp` | `streams` | `[string]` | Streams |
| `MigrationAdapterFirestoreHttp` | `targetPattern` | `string` | Target |
| `MigrationAdapterFirestoreHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `MigrationAdapterFirestoreHttp` | `tokenPattern` | `string` | Token |
| `MigrationAdapterFirestoreHttp` | `valuePattern` | `string` | Header value |
| `MigrationAdapterFirestoreTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `MigrationAdapterFirestoreTimeout` | `stepOwner` | `string` |  |
| `MigrationAdapterFirestoreTimeout` | `timeoutMs` | `number` | Deadline (ms) |

### `std-migration-adapter-markdown`

the markdown source adapter of a migration run. Each fetched document is one markdown file. A document becomes a root unit titled with its first level-1 heading (the document ref when a collection has none, 'document' for a lone document), whose content is the text before the first heading plus, when a single level-1 heading heads the file, the text under it; each further heading becomes a section unit nested by heading depth under the nearest shallower heading, with its own text as content, a slug (repeated slugs get -2, -3) and its line span as provenance. Headings inside fenced code blocks are text. Explicit pairs lift out of any body into qa units under their section and leave the body text: a Q:: line followed by an optional A:: line, and a **term** — definition line. Given several documents, the directory part of each ref becomes folder units, created once and nested, and a document nests under its directory's folder. A document with no title, body or heading is left out of the units and ledgered in skipped. Answers std-migration-job's MIGRATION_EXTRACT when the profile's adapter is markdown.

```clojure
uses MigrationAdapterMarkdown from "std/behaviors/std-migration-adapter-markdown"
```

Entity: `MigrationAdapterMarkdownRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MigrationAdapterMarkdown` | `MIGRATION_EXTRACT` | `MIGRATION_EXTRACTED` |

### `std-migration-adapter-paste`

the paste source adapter of a migration run: each fetched document becomes one root unit that carries the pasted text verbatim, titled with the document ref and annotated with its line count; no structure is inferred. A document with no non-blank character is left out of the units and ledgered in skipped with the reason. Answers std-migration-job's MIGRATION_EXTRACT when the profile's adapter is paste.

```clojure
uses MigrationAdapterPaste from "std/behaviors/std-migration-adapter-paste"
```

Entity: `MigrationAdapterPasteRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MigrationAdapterPaste` | `MIGRATION_EXTRACT` | `MIGRATION_EXTRACTED` |

### `std-migration-adapter-slack`

the Slack workspace-export adapter of a migration run. Each fetched document is one channel-day JSON file: an array of messages, whose ref is shaped channel/2026-08-01.json so that the directory before the file name is the channel. A channel becomes one folder unit titled #channel, created once at the first document of that channel (several documents share it); each ordinary message becomes a root unit nested under its channel, and a thread reply, matched by thread_ts, becomes a section unit nested under the message that opened the thread, carrying the text as content and source, channel, ts and author as metadata. A message that is not of type message, a system subtype such as a join or leave, or a blank message is left out of the units and ledgered in skipped with the reason. Given several documents, a document that is not a JSON array is ledgered in skipped and the rest still stage; given a single document it fails the run with MIGRATION_SOURCE_UNREADABLE. Answers std-migration-job's MIGRATION_EXTRACT when the profile's adapter is slack.

```clojure
uses MigrationAdapterSlack from "std/behaviors/std-migration-adapter-slack"
```

Entity: `MigrationAdapterSlackRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MigrationAdapterSlack` | `MIGRATION_EXTRACT`, `SLACK_PARSED` | `SLACK_PARSED`, `MIGRATION_EXTRACTED`, `MIGRATION_SOURCE_UNREADABLE` |

### `std-migration-job`

one import run of external data into the app, modeled as a persistent MigrationJob row with a lifecycle state machine: idle → fetching → mapping → reviewing → committing → done | failed. The source is a stored MigrationSourceProfile row, looked up by the picked source id: its http endpoints are read from the sourceOrigin knob with bearer auth named by the connectionRef secret knob (the secret itself never enters the run), each record the endpoints return becomes a document through the profile's shaping, and the profile's adapter parses the documents into target-neutral units — an adapter atom (std-migration-adapter-asana, -clockify, -slack, -markdown, -paste) answers MIGRATION_EXTRACT with MIGRATION_EXTRACTED. The profile's unitTargets and fieldMappings then map every unit onto a target entity deterministically: a slot with no mapping is ledgered in skipped, never dropped, and the staged rows are checked against the profile's captured target entities. The atom is split into a model (MigrationJobModel, the lifecycle, which announces the staged review as MIGRATION_REVIEW_SCENE), a web view (MigrationJobLifecycle, which renders an ImportPreviewTree of the staged rows) and a Rasm view (MigrationJobRasm, a flat list of the staged units in an overlay). Reviewing shows the staged rows; once the user approves (MIGRATION_APPROVED) the job emits MIGRATION_COMMIT_REQUESTED with the typed staged units, and the importing app persists them with one explicit arm per target entity and answers MIGRATION_COMMIT_DONE. A host that stages itself may send MIGRATION_STAGED. Terminal runs persist the job row for provenance. A database source is a named seam awaiting the postgres effect. Rebind the entity to a host-owned job entity via linkedEntity; target, supportedAdapters, sourceOrigin, connectionRef and reviewSlot are config knobs.

```clojure
uses MigrationJob from "std/behaviors/std-migration-job"
```

Entity: `MigrationJob` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MigrationJobModel` | `MIGRATION_START`, `MIGRATION_PROFILE_LOADED`, `MIGRATION_SOURCE_NEXT`, `MIGRATION_SOURCE_REPLIED`, `MIGRATION_SOURCE_UNREACHABLE`, `MIGRATION_CALL_FAILED`, `FETCH_DOCUMENT`, `MIGRATION_EXTRACTED`, `MIGRATION_STAGED`, `MIGRATION_DISCARDED`, `MIGRATION_EXTRACT_FAILED`, `MIGRATION_SOURCE_UNREADABLE`, `MIGRATION_APPROVED`, `MIGRATION_REJECTED`, `MIGRATION_REVIEW_READY`, `CLOSE`, `MIGRATION_COMMIT_REQUESTED`, `MIGRATION_COMMIT_DONE`, `RESET`, `MIGRATION_COMPLETED`, `MIGRATION_WRITE_FAILED`, `MIGRATION_RETRY`, `MIGRATION_FAILED` | `MIGRATION_PROFILE_LOADED`, `MIGRATION_SOURCE_NEXT`, `MIGRATION_HTTP_SEND`, `MIGRATION_SOURCE_UNREACHABLE`, `MIGRATION_CALL_FAILED`, `MIGRATION_WRITE_FAILED`, `MIGRATION_EXTRACT`, `MIGRATION_COMMIT_REQUESTED`, `MIGRATION_FETCHED`, `MIGRATION_DOCUMENT`, `MIGRATION_REVIEW_READY`, `MIGRATION_REVIEW_SCENE`, `MIGRATION_COMPLETED`, `MIGRATION_FAILED` |
| `MigrationJobLifecycle` | `MIGRATION_REVIEW_SCENE`, `REVIEW_APPROVE_CLICK`, `REVIEW_DISCARD_CLICK`, `CLOSE` | `APPROVE_PRESSED`, `DISCARD_PRESSED`, `CLOSE_PRESSED` |
| `MigrationJobRasm` | `MIGRATION_REVIEW_SCENE`, `APPROVE_TAPPED`, `DISCARD_TAPPED`, `RASM_OVERLAY_DISMISSED` | `RASM_OVERLAY_OPEN`, `RASM_OVERLAY_CLOSE`, `RASM_LIST_ROWS`, `RASM_TEXT_SET`, `RASM_PRESS_SET`, `APPROVE_PRESSED`, `DISCARD_PRESSED`, `CLOSE_PRESSED` |
| `MigrationJobHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `MigrationJobHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `MigrationJobTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MigrationJobModel` | `sourceOrigin` | `url` | Source origin |
| `MigrationJobModel` | `supportedAdapters` | `[string]` | Composed adapters |
| `MigrationJobModel` | `target` | `string` | Target entity |
| `MigrationJobLifecycle` | `reviewSlot` | `slot` | Review slot |
| `MigrationJobRasm` | `approveId` | `string` | Approve id |
| `MigrationJobRasm` | `approveLabel` | `MessageKey` | Approve label |
| `MigrationJobRasm` | `discardId` | `string` | Discard id |
| `MigrationJobRasm` | `discardLabel` | `MessageKey` | Discard label |
| `MigrationJobRasm` | `listId` | `string` | List id |
| `MigrationJobRasm` | `overlayId` | `string` | Overlay id |
| `MigrationJobRasm` | `skippedTextId` | `string` | Skipped text id |
| `MigrationJobHttp` | `alpn` | `[string]` | ALPN |
| `MigrationJobHttp` | `bodyMethods` | `[string]` | Body methods |
| `MigrationJobHttp` | `chunkSizePattern` | `string` | Chunk size |
| `MigrationJobHttp` | `credential` | `secret` | Credential |
| `MigrationJobHttp` | `credentialEncode` | `string` | Credential encode |
| `MigrationJobHttp` | `credentialHeader` | `string` | Credential header |
| `MigrationJobHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `MigrationJobHttp` | `credentialIn` | `string` | Credential placement |
| `MigrationJobHttp` | `credentialName` | `string` | Credential name |
| `MigrationJobHttp` | `credentialOptional` | `boolean` | Credential optional |
| `MigrationJobHttp` | `credentialPrefix` | `string` | Credential prefix |
| `MigrationJobHttp` | `credentialScope` | `string` | Credential scope |
| `MigrationJobHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `MigrationJobHttp` | `framingHeaders` | `[string]` | Framing headers |
| `MigrationJobHttp` | `hexDigits` | `string` | Hex digits |
| `MigrationJobHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `MigrationJobHttp` | `keepAlive` | `boolean` | Keep the connection |
| `MigrationJobHttp` | `lengthPattern` | `string` | Content length |
| `MigrationJobHttp` | `maxBody` | `number` | Largest body |
| `MigrationJobHttp` | `maxHead` | `number` | Largest head |
| `MigrationJobHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `MigrationJobHttp` | `pool` | `string` | Connection pool |
| `MigrationJobHttp` | `poolUses` | `number` | Calls per pooled socket |
| `MigrationJobHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `MigrationJobHttp` | `recvBytes` | `number` | Read size |
| `MigrationJobHttp` | `serverName` | `string` | Server name |
| `MigrationJobHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `MigrationJobHttp` | `statusLinePattern` | `string` | Status line |
| `MigrationJobHttp` | `stepOwner` | `string` |  |
| `MigrationJobHttp` | `streams` | `[string]` | Streams |
| `MigrationJobHttp` | `targetPattern` | `string` | Target |
| `MigrationJobHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `MigrationJobHttp` | `tokenPattern` | `string` | Token |
| `MigrationJobHttp` | `valuePattern` | `string` | Header value |
| `MigrationJobTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `MigrationJobTimeout` | `stepOwner` | `string` |  |
| `MigrationJobTimeout` | `timeoutMs` | `number` | Deadline (ms) |

### `std-owner-overlay`

the read-time owner overlay as data. OVERLAY_PICK chooses which of a set of shared rows 'is' a viewer: the row ids sorted, indexed by the first four bytes of SHA-256 of the owner id (big-endian) modulo the row count, so the same viewer lands on the same row whatever order the store read them in. OVERLAY_APPLY sets the named owner fields of that one row to the viewer in the answer only; every other row comes back as it was. Reading rows and answering a request are the host's.

```clojure
uses OwnerOverlay from "std/behaviors/std-owner-overlay"
```

Entity: `OverlayRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OwnerOverlay` | `OVERLAY_PICK`, `OVERLAY_APPLY` | `OVERLAY_PICKED`, `OVERLAY_APPLIED` |

### `std-postgres`

one read-only SQL query on a real Postgres server, over the held session of std-row-store-postgres (the v3 wire protocol is .lolo over os/tcp-connect, os/send and os/recv). PG_QUERY carries one SELECT (or WITH ... SELECT) and its bind values for $1, $2, ...; std-sql-select-guard refuses anything that writes before the session is touched. PG_RESULT answers the rows (maps of column name to value), the row count the server's CommandComplete reported and the columns with their type OIDs. A statement that is refused, a server error (with its SQLSTATE), an unreachable server or a rejected login answers PG_FAILED. Values: booleans, numbers, null, text and lists of those; an int8 past 2^53, numeric, json, jsonb, uuid, date, time, timestamp and every other type arrive as the text Postgres prints, timestamptz as UTC ISO text and bytea as base64. The connection is the DATABASE_URL form without the password (postgres://user@host:port/database) with an sslmode; the login password is the password credential (default POSTGRES_PASSWORD), which the kernel holds and the program never sees; the host and port knobs are the net grant the app declares. Every session opens read-only (default_transaction_read_only on in the startup message), so the server refuses a write the guard did not catch; PG_QUERY may name another database on the same server by its url.

```clojure
uses Postgres from "std/behaviors/std-postgres"
```

Entity: `RowStoreFlight` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PostgresSession` | `PG_KINDS_KEPT`, `PG_KINDS_UNKEPT`, `PG_BROKEN`, `REPLY_TIMER_ELAPSED`, `REPLY_SHUT`, `PG_CLOSED`, `PG_POOLED`, `PG_POOL_COUNTED`, `PG_POOL_PUT_FAILED`, `PG_TERMINATED`, `ROWS_QUERY`, `ROWS_WRITE`, `ROWS_ENSURE_INDEXES`, `ROW_READ`, `ROW_LIST`, `ROWS_SQL`, `PG_FINISH`, `PG_CONNECTED`, `PG_IO_FAILED`, `PG_OPEN`, `PG_SLOT_GRANTED`, `PG_POOL_LISTED`, `PG_POOL_TAKEN`, `PG_POOL_FAILED`, `PG_PING_SENT`, `PG_PONG`, `PG_PING_FAILED`, `PG_RECEIVED`, `PG_PROOF_FAILED`, `PG_NONCE_DRAWN`, `PG_NONCE_FAILED`, `PG_FRAME`, `PG_FLUSH`, `PG_PLAN`, `PG_KINDS`, `PG_KINDED`, `PG_KINDS_CACHED`, `PG_KINDS_UNCACHED`, `PG_BUILD`, `PG_COMPOSE`, `PG_OP`, `PG_OPPED`, `PG_OUTCOME`, `PG_RECORD` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `ROWS_INDEXES_ENSURED`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `SQL_ROWS`, `SQL_FAILED`, `PG_WIRE_SENT`, `PG_BROKEN`, `PG_BUILD`, `PG_CLOSED`, `PG_TERMINATED`, `PG_POOL_TAKEN`, `PG_POOL_FAILED`, `PG_OPEN`, `PG_POOLED`, `PG_POOL_PUT_FAILED`, `PG_PING_SENT`, `PG_PING_FAILED`, `PG_PONG`, `PG_COMPOSE`, `PG_CONNECTED`, `PG_FINISH`, `PG_FLUSH`, `PG_FRAME`, `PG_IO_FAILED`, `PG_KINDED`, `PG_KINDS`, `PG_KINDS_CACHED`, `PG_KINDS_UNCACHED`, `PG_KINDS_KEPT`, `PG_KINDS_UNKEPT`, `PG_NONCE_DRAWN`, `PG_NONCE_FAILED`, `PG_OP`, `PG_OPPED`, `PG_OUTCOME`, `PG_PLAN`, `PG_PROOF_FAILED`, `PG_RECEIVED`, `PG_RECORD`, `PG_SLOT_ASK`, `REPLY_WAIT`, `REPLY_WAIT_DONE`, `REPLY_SHUT` |
| `PostgresReplyTimer` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `PostgresGuard` | `SQL_GUARD_CHECK` | `SQL_GUARD_CHECKED` |
| `PostgresClient` | `PG_QUERY`, `SQL_GUARD_CHECKED`, `SQL_ROWS`, `SQL_FAILED`, `STORE_FAILED` | `PG_RESULT`, `PG_FAILED`, `SQL_GUARD_CHECK`, `ROWS_SQL` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PostgresSession` | `database` | `string` | Database |
| `PostgresSession` | `host` | `string` | Host |
| `PostgresSession` | `maxOpen` | `number` | Most sessions open at once |
| `PostgresSession` | `password` | `secret` | Password |
| `PostgresSession` | `pool` | `string` | Connection pool |
| `PostgresSession` | `poolIdleMs` | `number` | Pooled session idle limit (ms) |
| `PostgresSession` | `poolMax` | `number` | Idle sessions kept per URL |
| `PostgresSession` | `poolUses` | `number` | Asks per pooled session |
| `PostgresSession` | `port` | `number` | Port |
| `PostgresSession` | `queryCapabilities` | `std-row-store-postgres::QueryCapabilities` |  |
| `PostgresSession` | `readCacheMs` | `number` | Read cache time |
| `PostgresSession` | `readOnly` | `boolean` | Read-only sessions |
| `PostgresSession` | `recvBytes` | `number` | Read size |
| `PostgresSession` | `replyTimeoutMs` | `number` | Reply wait (ms) |
| `PostgresSession` | `sslmode` | `string` | SSL mode |
| `PostgresSession` | `statementTimeoutMs` | `number` | Statement timeout (ms) |
| `PostgresSession` | `url` | `string` | Connection URL |
| `PostgresSession` | `user` | `string` | User |
| `PostgresSession` | `writeCapabilities` | `std-row-store-postgres::WriteCapabilities` |  |
| `PostgresReplyTimer` | `delayMs` | `number` | Delay (ms) |

### `std-profitability`

profit and loss over the caller's own records: revenue rows (an amount, optionally only those whose status field holds the paid value), labour rows (hours at an internal cost rate, optionally billable hours at a bill rate) and, optionally, other-cost rows (an amount). COMPUTE_PROFITABILITY { key, scope, periodStart, periodEnd } reads the three entities the knobs name, keeps the rows whose scope field equals `scope` (blank = every row) and whose date falls in the period (blank bound = open), groups them by each entity's group field (blank = one total group) and answers PROFITABILITY_COMPUTED { key, rows, total }, every row and the total carrying revenue, laborCost, otherCost, profit, marginPercent, workedHours, billableHours, standardValue, realizationRate and utilization. marginPercent is profit over revenue, rounded; a group with cost and no revenue is -100, with neither 0. realizationRate is revenue over the billable hours' value at rate, utilization billable over worked hours (0 when the divisor is 0). A read over maxRows answers PROFITABILITY_FAILED naming the entity and the cap instead of computing over part of the rows; a read failure answers PROFITABILITY_FAILED with the store's message. A request while one is in flight answers PROFITABILITY_FAILED { code: busy }; route the request `per` its key to run several at once.

```clojure
uses Profitability from "std/behaviors/std-profitability"
```

Entity: `ProfitabilityRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ProfitabilityCompute` | `COMPUTE_PROFITABILITY`, `ProfitRevenueRead`, `ProfitReadFailed`, `ProfitLaborRead`, `PROFITABILITY_LABOR_STAGED`, `PROFITABILITY_COSTS_READ`, `PROFITABILITY_COSTS_FAILED`, `PROFITABILITY_SETTLE` | `PROFITABILITY_COMPUTED`, `PROFITABILITY_FAILED`, `PROFITABILITY_LABOR_STAGED`, `PROFITABILITY_SETTLE`, `PROFITABILITY_COSTS_WANTED`, `ProfitRevenueRead`, `ProfitLaborRead`, `ProfitReadFailed` |
| `ProfitCostReader` | `COSTS_NEXT`, `COSTS_WANTED`, `ProfitCostRead`, `ProfitCostReadFailed`, `ProfitExtraCostRead`, `ProfitExtraCostReadFailed` | `COSTS_NEXT`, `COSTS_WANTED`, `PROFITABILITY_COSTS_READ`, `PROFITABILITY_COSTS_FAILED`, `ProfitCostRead`, `ProfitCostReadFailed`, `ProfitExtraCostRead`, `ProfitExtraCostReadFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ProfitabilityCompute` | `includeOtherCosts` | `boolean` | Count other costs |
| `ProfitabilityCompute` | `laborBillRateField` | `string` | Bill rate field |
| `ProfitabilityCompute` | `laborBillableField` | `string` | Billable field |
| `ProfitabilityCompute` | `laborCostRateField` | `string` | Cost rate field |
| `ProfitabilityCompute` | `laborDateField` | `string` | Labour date field |
| `ProfitabilityCompute` | `laborEntity` | `entity` | Labour records |
| `ProfitabilityCompute` | `laborGroupField` | `string` | Labour group field |
| `ProfitabilityCompute` | `laborHoursField` | `string` | Hours field |
| `ProfitabilityCompute` | `laborScopeField` | `string` | Labour scope field |
| `ProfitabilityCompute` | `maxRows` | `number` | Most rows read per entity |
| `ProfitabilityCompute` | `revenueAmountField` | `string` | Revenue amount field |
| `ProfitabilityCompute` | `revenueDateField` | `string` | Revenue date field |
| `ProfitabilityCompute` | `revenueEntity` | `entity` | Revenue records |
| `ProfitabilityCompute` | `revenueGroupField` | `string` | Revenue group field |
| `ProfitabilityCompute` | `revenuePaidValue` | `string` | Counted status |
| `ProfitabilityCompute` | `revenueScopeField` | `string` | Revenue scope field |
| `ProfitabilityCompute` | `revenueStatusField` | `string` | Revenue status field |
| `ProfitabilityCompute` | `revenueStatusValues` | `[string]` | Counted statuses |
| `ProfitCostReader` | `costAmountField` | `string` | Cost amount field |
| `ProfitCostReader` | `costDateField` | `string` | Cost date field |
| `ProfitCostReader` | `costEntity` | `entity` | Other-cost records |
| `ProfitCostReader` | `costGroupField` | `string` | Cost group field |
| `ProfitCostReader` | `costScopeField` | `string` | Cost scope field |
| `ProfitCostReader` | `extraCostAmountField` | `string` | Second cost amount field |
| `ProfitCostReader` | `extraCostDateField` | `string` | Second cost date field |
| `ProfitCostReader` | `extraCostEntity` | `entity` | Second cost records |
| `ProfitCostReader` | `extraCostGroupField` | `string` | Second cost group field |
| `ProfitCostReader` | `extraCostScopeField` | `string` | Second cost scope field |
| `ProfitCostReader` | `includeExtraCosts` | `boolean` | Count a second cost source |
| `ProfitCostReader` | `maxRows` | `number` | Most cost rows read |

### `std-progress-storage`

saves a progress object through object storage, split into a model and a view. ProgressStorageModel handles UPLOAD (a toast, then STORAGE_UPLOAD with the configured bucket, access level and size limit) and reports the storage answer (PROGRESS_STORED, PROGRESS_STORE_FAILED) as a toast. ProgressStorage renders the form slot (formTrait) only; it draws nothing that depends on the model, so it takes no scene. Rebind linkedEntity and restate the storage client's STORAGE_UPLOADED and STORAGE_FAILED routes on the model.

```clojure
uses ProgressStorage from "std/behaviors/std-progress-storage"
```

Entity: `ProgressTarget` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ProgressStorageModel` | `UPLOAD`, `PROGRESS_STORED`, `PROGRESS_STORE_FAILED` | `STORAGE_UPLOAD` |
| `ProgressStorage` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ProgressStorageModel` | `acl` | `string` | Access |
| `ProgressStorageModel` | `bucket` | `string` | Bucket |
| `ProgressStorageModel` | `maxSize` | `number` | Max size |
| `ProgressStorage` | `formTrait` | `trait` | Form trait |

### `std-record-store`

saves the records other traits collect. Route a form's SAVE to DO_CREATE or DO_UPDATE and a delete confirmation to DO_DELETE; it runs the persist and emits RECORD_CREATED / RECORD_UPDATED / RECORD_DELETED so lists can reload.

```clojure
uses RecordStore from "std/behaviors/std-record-store"
```

Entity: `StoredRecord` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RecordStore` | `DO_CREATE`, `DO_UPDATE`, `DO_DELETE`, `RECORD_CREATED`, `RECORD_UPDATED`, `RECORD_DELETED`, `RecordSaveFailed` | `RECORD_CREATED`, `RECORD_UPDATED`, `RECORD_DELETED`, `RecordSaveFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RecordStore` | `ownerField` | `string` | Which field records who created it? |

### `std-redis`

a cache, counter, lock and message channel on a real Redis server: each call becomes one RESP command for std-resp-client, which speaks RESP over os/tcp-connect, os/send, os/recv and os/close. REDIS_GET, REDIS_SET (ttl in seconds), REDIS_DELETE, REDIS_INCREMENT (INCRBY), REDIS_EXPIRE (seconds, PEXPIRE), REDIS_PUBLISH, REDIS_LOCK (SET NX PX, ttl in milliseconds; the lock id is drawn from the host CSPRNG) and REDIS_UNLOCK (EVAL of the compare-and-delete script, so only the holder releases). Values are text. Every failure answers REDIS_FAILED with the action, the failure kind (refused, timeout, failed, protocol, unsupported, redis), the server's error word when it answered one, and the message. Calls overlap: the wire pipelines them over one connection and answers each in order. AUTH and the ACL user ride the RedisWire knobs: authenticated true sends AUTH [user] password ahead of the command, the password being the credential the password secret knob names (default REDIS_PASSWORD), filled into the send by the host so the atom never holds it; a credential that is not held answers REDIS_FAILED unconfigured. Not carried yet: TLS (rediss) and subscribing (G-ORB-307). The server is the host and port knobs, which the net grant names.

```clojure
uses Redis from "std/behaviors/std-redis"
```

Entity: `RedisCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RedisWire` | `REPLY_TIMER_ELAPSED`, `REPLY_SHUT`, `RESP_CLOSED`, `RESP_SENT`, `RESP_READ`, `RESP_IO_FAILED`, `RESP_RUN`, `RESP_AUTH_READ`, `RESP_CONNECTED`, `RESP_WANT`, `RESP_STEP`, `RESP_LINE`, `RESP_FRAME`, `RESP_ABORT` | `REPLY_WAIT`, `REPLY_WAIT_DONE`, `REPLY_SHUT`, `RESP_REPLIED`, `RESP_FAILED`, `RESP_WIRE_SENT`, `RESP_AUTH_READ`, `RESP_ABORT`, `RESP_STEP`, `RESP_WANT`, `RESP_LINE`, `RESP_FRAME`, `RESP_CONNECTED`, `RESP_SENT`, `RESP_READ`, `RESP_IO_FAILED`, `RESP_CLOSED` |
| `RedisReplyTimer` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `RedisClient` | `REDIS_GET`, `REDIS_REPLY`, `REDIS_SET`, `REDIS_DELETE`, `REDIS_INCREMENT`, `REDIS_EXPIRE`, `REDIS_PUBLISH`, `REDIS_LOCK`, `REDIS_LOCK_ID_DRAWN`, `REDIS_LOCK_ID_FAILED`, `REDIS_UNLOCK`, `RESP_REPLIED`, `RESP_FAILED` | `REDIS_GOT`, `REDIS_SET_DONE`, `REDIS_DELETED`, `REDIS_INCREMENTED`, `REDIS_EXPIRED`, `REDIS_PUBLISHED`, `REDIS_LOCKED`, `REDIS_UNLOCKED`, `REDIS_FAILED`, `REDIS_REPLY`, `RESP_RUN`, `REDIS_LOCK_ID_DRAWN`, `REDIS_LOCK_ID_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RedisWire` | `authenticated` | `boolean` | Authenticate |
| `RedisWire` | `db` | `number` | Database |
| `RedisWire` | `host` | `string` | Host |
| `RedisWire` | `maxReply` | `number` | Largest reply |
| `RedisWire` | `password` | `secret` | Password |
| `RedisWire` | `port` | `number` | Port |
| `RedisWire` | `recvBytes` | `number` | Read size |
| `RedisWire` | `replyTimeoutMs` | `number` | Reply wait (ms) |
| `RedisWire` | `user` | `string` | ACL user |
| `RedisReplyTimer` | `delayMs` | `number` | Delay (ms) |

### `std-relation-guard`

referential checks an app states explicitly, one trait per relation. CheckReference { row } fetches the related entity's rows named by the row's foreign-key field (one id or a list) and answers ReferenceValid { row } when every id names a stored row, else ReferenceBroken { row, missing } listing the ids that name none; a row whose foreign key is empty answers valid unless `required` is on. CheckRestrict { id } fetches the dependent rows whose foreign key is that id and answers RestrictClear { id } when there are none, else RestrictBlocked { id, count } so the caller refuses the delete. The check-only events write nothing; the caller decides what a broken reference or a blocked delete does. The write barrier: GUARDED_WRITE { entity, row } runs the reference check and persists the row (a create when it has no id, an upsert when it has one) only when every reference is valid, answering WRITTEN { row } or WRITE_REFUSED { row, missing }; GUARDED_DELETE { entity, id } runs the restrict check and deletes the row only when no dependent remains, answering DELETED { id } or DELETE_REFUSED { id, count }. `entity` names the entity written or deleted and must equal the trait's `writeEntity` (another entity's event is left to its own trait); an app routes its create, update and delete events through these two instead of writing directly. Compose: `uses std-relation-guard`, then `trait G = RelationGuard.traits.RelationGuard -> Entity { config { writeEntity, relatedEntity, foreignKeyField, dependentEntity, dependentKeyField } listens { ... } }`, one per relation. Cascade is std-cascade-on-delete.

```clojure
uses RelationGuard from "std/behaviors/std-relation-guard"
```

Entity: `RelationGuardRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RelationGuard` | `GUARDED_WRITE`, `GUARDED_DELETE`, `CheckReference`, `CheckRestrict`, `GuardFailed`, `WantedKnown`, `ReferenceLoaded`, `DependentsLoaded`, `WriteCommitted`, `DeleteCommitted`, `CommitFailed` | `WRITTEN`, `WRITE_REFUSED`, `DELETED`, `DELETE_REFUSED`, `WriteCommitted`, `DeleteCommitted`, `CommitFailed`, `ReferenceValid`, `ReferenceBroken`, `RestrictClear`, `RestrictBlocked`, `WantedKnown`, `ReferenceLoaded`, `DependentsLoaded`, `GuardFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RelationGuard` | `checkReferences` | `boolean` | Check references on write |
| `RelationGuard` | `dependentEntity` | `entity` | Dependent entity |
| `RelationGuard` | `dependentKeyField` | `string` | Dependent foreign-key field |
| `RelationGuard` | `foreignKeyField` | `string` | Foreign-key field |
| `RelationGuard` | `relatedEntity` | `entity` | Related entity |
| `RelationGuard` | `required` | `boolean` | Reference required |
| `RelationGuard` | `writeEntity` | `entity` | Guarded entity |

### `std-relation-include`

populates the rows a relation field points at into rows an app already holds. IncludeRows { rows } fetches the related entity's rows whose id appears in the rows' foreign-key field (a single id or a list of ids), then answers RowsIncluded { rows } with each row carrying its related row (to-one) or related rows (to-many) under `attachAs`. A row with no foreign key is returned unchanged; a to-one row whose foreign key matches no related row (deleted, or one the viewer may not read) gets null under `attachAs`, so a field declared `Row?` reads the unreadable case. A to-many row keeps the related rows that were found. When the related fetch fails the held rows are still answered on RowsIncluded, each row with a foreign key carrying null under `attachAs` (the relation is unavailable), and RelationIncludeFailed { error } is emitted, so a list shows and the failure is visible. One trait per relation: compose one with relatedEntity, foreignKeyField and attachAs set; the inclusion is one explicit fetch, stated in the app, and the kernel reads no relation on its own. Depth is one level: a related row is attached as stored. The second trait, RelationOptions, answers a picker: RELATION_OPTIONS_ASK { entity, labelField } fetches that entity's rows and answers RELATION_OPTIONS { entity, options } with one { id, label } per row (label read from labelField), or RELATION_OPTIONS_FAILED { entity, error }; a form binds its relation field's picker to that list. Compose: `uses std-relation-include`, then `trait Inc = RelationInclude.traits.RelationInclude -> Entity { config { relatedEntity, foreignKeyField, attachAs, toMany } listens { ... } }` and `trait Opts = RelationInclude.traits.RelationOptions { config { relatedEntity } listens { ... } }`, one per relation (an ask answers only the trait whose relatedEntity it names).

```clojure
uses RelationInclude from "std/behaviors/std-relation-include"
```

Entity: `RelationIncludeRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RelationInclude` | `IncludeRows`, `IncludeFailed`, `WantedCounted`, `RelatedLoaded` | `RelationIncludeFailed`, `RowsIncluded`, `RelatedLoaded`, `WantedCounted`, `IncludeFailed` |
| `RelationOptions` | `RELATION_OPTIONS_ASK`, `OptionsLoaded`, `OptionsFailed` | `RELATION_OPTIONS`, `RELATION_OPTIONS_FAILED`, `OptionsLoaded`, `OptionsFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RelationInclude` | `attachAs` | `string` | Attach as |
| `RelationInclude` | `foreignKeyField` | `string` | Foreign-key field |
| `RelationInclude` | `relatedEntity` | `entity` | Related entity |
| `RelationInclude` | `toMany` | `boolean` | To-many relation |
| `RelationOptions` | `maxOptions` | `number` | Most options |
| `RelationOptions` | `relatedEntity` | `entity` | Related entity |

### `std-resp-client`

RESP2 over os/tcp-connect, os/send, os/recv and os/close, bytes/* and str/*: the wire of the retired runtime drivers/redis. RESP_RUN { key, argv } is one command; calls with different keys run concurrently over ONE connection: the first call connects, later calls are written at once (or after the handshake when one is configured), the keys in flight are an ordered table because RESP replies come back in the order the commands were written, and each reply frame answers the oldest key. The connection closes when the table empties. A configured AUTH and SELECT db (db above 0) are one pipelined write whose reply is checked to be +OK before any command goes out. A command is a RESP array of bulk strings (the length counts UTF-8 bytes); a reply split across reads asks for more until the frame is whole. Replies map: +OK is text, an integer is a number, $-1 and *-1 are null, a bulk is UTF-8 text (invalid UTF-8 answers kind unsupported), -ERR word ... answers that key with kind redis and the first word as code while the other keys go on; a frame with an unknown type byte, a non-integer or too small length or a bulk not CRLF-terminated, a close inside a reply, a read timeout, a refused or failed transport or a reply past the largest reply fails EVERY key in flight with the same kind (protocol, failed, timeout, refused) and closes. A read or failure that belongs to an earlier socket (its ask key names the socket) is ignored. When authenticated, AUTH [user] password is the first command of the handshake pipeline: the password is the password credential, a secret knob the host fills into the os/send at the boundary as a credential segment, so the program, the journal and RESP_WIRE_SENT never hold it (the wire diagnostic shows the frame without the password bytes); a credential that is not held fails every key in flight with kind unconfigured before any connect. Not carried yet: array replies (kind unsupported), integers beyond 2^53 and TLS (rediss).

```clojure
uses RespClient from "std/behaviors/std-resp-client"
```

Entity: `RespCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ReplyTimer` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `RespClient` | `REPLY_TIMER_ELAPSED`, `REPLY_SHUT`, `RESP_CLOSED`, `RESP_SENT`, `RESP_READ`, `RESP_IO_FAILED`, `RESP_RUN`, `RESP_AUTH_READ`, `RESP_CONNECTED`, `RESP_WANT`, `RESP_STEP`, `RESP_LINE`, `RESP_FRAME`, `RESP_ABORT` | `REPLY_WAIT`, `REPLY_WAIT_DONE`, `REPLY_SHUT`, `RESP_REPLIED`, `RESP_FAILED`, `RESP_WIRE_SENT`, `RESP_AUTH_READ`, `RESP_ABORT`, `RESP_STEP`, `RESP_WANT`, `RESP_LINE`, `RESP_FRAME`, `RESP_CONNECTED`, `RESP_SENT`, `RESP_READ`, `RESP_IO_FAILED`, `RESP_CLOSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ReplyTimer` | `delayMs` | `number` | Delay (ms) |
| `RespClient` | `authenticated` | `boolean` | Authenticate |
| `RespClient` | `db` | `number` | Database |
| `RespClient` | `host` | `string` | Host |
| `RespClient` | `maxReply` | `number` | Largest reply |
| `RespClient` | `password` | `secret` | Password |
| `RespClient` | `port` | `number` | Port |
| `RespClient` | `recvBytes` | `number` | Read size |
| `RespClient` | `replyTimeoutMs` | `number` | Reply wait (ms) |
| `RespClient` | `user` | `string` | ACL user |

### `std-row-store-file`

a row-store driver over one JSON file per entity type (<dir><entityType>.json holding { rows, changes }: the rows and the change log in the same file). ROW_READ answers the row with the id (or none), ROW_LIST every row; ROWS_QUERY is answered only for the plain whole-table query (no policy, filter, order, window or nearest: ROWS_PAGE or ROWS_IDS with the file's row count) and is STORE_UNSUPPORTED otherwise, because the file store pushes no query down (queryCapabilities lists nothing, so the kernel reads ROW_LIST and filters itself). ROWS_WRITE applies the batch's create, upsert, update and delete ops in order against the file's rows with the kernel's reference semantics: create on a taken id is duplicate-id, update or delete of a miss is not-found, a guard that does not hold on the stored row is refused (guards run through row/matches, the kernel's one predicate evaluator, so every guard form is declared), and update and delete report the row as it was only when the op carried a guard. An atomic batch writes nothing when an op fails and reports rolled-back for the earlier ops; a stop batch keeps what was applied and reports only the ops that ran. All ops of a batch must name one entity type. The entity type names the file, so it is letters, digits, _ and - only; anything else is STORE_FAILED. A batch lands through one temp file: the whole new value { rows, changes } (the log is the old changes plus one record { op, entityType, id, at } per applied create, update or delete; a record never copies the row, so the file grows with the live rows, not with the number of writes, and a record written before that rule loses its row copy on the next write) is written to <file>.tmp, then ONE rename puts it onto <type>.json, so rows and log can never disagree and a failed write leaves the previous file unchanged. A null counts as absent at every depth: op data is folded bottom-up (tree/fold over the nullable recursive type OpCell) so create and upsert store and report the row with every null map entry removed and every null list element removed (the list shrinks, later elements shift down), and an update merges the same normalized data and additionally removes each top-level field whose data value is null from the stored row; the file never holds a null anywhere and always reads back as a Row. A bare-array <type>.json (the retired format) is not accepted or migrated: reading one (or malformed JSON) is STORE_FAILED naming the expected { rows, changes } shape; a typed json/parse is not checked at run time, so conformance is decided by json/valid plus the presence of rows and changes; a missing file is empty. Needs the fs grants on the directory (read, write, remove, create). Every ask reads the whole table: the file is read through os/open and os/read in 16 MiB pieces joined in order, so a table over the 64 MiB os/read-file cap still reads, and a ROW_READ of one row costs the whole file.

```clojure
uses RowStoreFile from "std/behaviors/std-row-store-file"
```

Entity: `RowStoreFlight` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RowStoreDriver` | `ROW_READ`, `ROW_LIST`, `ROWS_QUERY`, `ROWS_WRITE`, `FILE_OPENED`, `CHUNK_READ`, `FILE_CLOSED`, `CHUNK_FAILED`, `READ_ABORTED`, `FILE_READ`, `FILE_UNREADABLE`, `FILE_READ_FAILED`, `ROWS_LOADED`, `DIR_READY`, `WRITE_FAILED`, `ROWS_SAVED`, `ROWS_MOVED` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `ROWS_LOADED`, `FILE_UNREADABLE`, `DIR_READY`, `ROWS_SAVED`, `ROWS_MOVED`, `FILE_READ`, `FILE_READ_FAILED`, `FILE_OPENED`, `CHUNK_READ`, `CHUNK_FAILED`, `FILE_CLOSED`, `READ_ABORTED`, `WRITE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RowStoreDriver` | `anchor` | `RowStoreAnchor` | Folder anchor |
| `RowStoreDriver` | `dir` | `string` | Directory |
| `RowStoreDriver` | `queryCapabilities` | `QueryCapabilities` |  |
| `RowStoreDriver` | `writeCapabilities` | `WriteCapabilities` |  |

### `std-row-store-postgres`

a row-store driver over a Postgres v3 session per ask, in .lolo over os/tcp-connect, os/send, os/recv and os/close, bytes/*, str/*, hash/* and bit/* (no postgres effect, no new operator): a native .lolo driver, the one place the Postgres row-store behavior lives. It answers the row-store typed verbs (ROW_READ, ROW_LIST, ROWS_QUERY, ROWS_WRITE, ROWS_ENSURE_INDEXES) with the exact SQL of spec/store/row-store-postgres.lolo: one table per entity (snake_case, pluralised, or the declared collection), stamps in created_at and updated_at, parameterised two-valued-logic predicates pushed down, an exact total from a window count, atomic batches in BEGIN and COMMIT, stop batches and the atomic take in one statement, and column kinds discovered from information_schema. The wire is spoken here: an SSLRequest unless sslmode is disable or allow (an S answer is STORE_FAILED because os sockets carry no TLS), the startup message, cleartext, md5 and SCRAM-SHA-256 login (HMAC built from hash/sha 256 over bytes), then every statement is one Parse, Bind, Describe, Execute and Sync send read until ReadyForQuery. Each ask opens its own session and closes it when the ask is answered (it sends Terminate and closes once that send settles, EXEC-QUEUE-10) or fails: the store seam asks in a fresh frame per ask key (EXEC-STORE-4), so no frame ever sends a second ask on a session it holds, and a session kept open would be a server connection nothing uses again. A NULL cell is absent from an entity row (an SQL answer keeps it null), as Firestore leaves an unset field absent: the kernel takes an absent field at any declaration and refuses null at a non-nullable one (EXEC-EVAL-10). Every send emits PG_WIRE_SENT with the stage, the SQL, the binds and the exact frame, the diagnostic the replay goldens assert. One request is in flight per frame: the store seam asks the driver in a frame keyed by the ask (EXEC-STORE-4), and orb validate refuses a trait outside the driver that emits a row verb (ORB_STORE_VERB_OUTSIDE_SEAM).

```clojure
uses RowStorePostgres from "std/behaviors/std-row-store-postgres"
```

Entity: `RowStoreFlight` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OpenGate` | `SLOT_ASK`, `SLOT_DONE` | `SLOT_GRANTED` |
| `ReplyTimer` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `RowStoreDriver` | `PG_KINDS_KEPT`, `PG_KINDS_UNKEPT`, `PG_BROKEN`, `REPLY_TIMER_ELAPSED`, `REPLY_SHUT`, `PG_CLOSED`, `PG_POOLED`, `PG_POOL_COUNTED`, `PG_POOL_PUT_FAILED`, `PG_TERMINATED`, `ROWS_QUERY`, `ROWS_WRITE`, `ROWS_ENSURE_INDEXES`, `ROW_READ`, `ROW_LIST`, `ROWS_SQL`, `PG_FINISH`, `PG_CONNECTED`, `PG_IO_FAILED`, `PG_OPEN`, `PG_SLOT_GRANTED`, `PG_POOL_LISTED`, `PG_POOL_TAKEN`, `PG_POOL_FAILED`, `PG_PING_SENT`, `PG_PONG`, `PG_PING_FAILED`, `PG_RECEIVED`, `PG_PROOF_FAILED`, `PG_NONCE_DRAWN`, `PG_NONCE_FAILED`, `PG_FRAME`, `PG_FLUSH`, `PG_PLAN`, `PG_KINDS`, `PG_KINDED`, `PG_KINDS_CACHED`, `PG_KINDS_UNCACHED`, `PG_BUILD`, `PG_COMPOSE`, `PG_OP`, `PG_OPPED`, `PG_OUTCOME`, `PG_RECORD` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `ROWS_INDEXES_ENSURED`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `SQL_ROWS`, `SQL_FAILED`, `PG_WIRE_SENT`, `PG_BROKEN`, `PG_BUILD`, `PG_CLOSED`, `PG_TERMINATED`, `PG_POOL_TAKEN`, `PG_POOL_FAILED`, `PG_OPEN`, `PG_POOLED`, `PG_POOL_PUT_FAILED`, `PG_PING_SENT`, `PG_PING_FAILED`, `PG_PONG`, `PG_COMPOSE`, `PG_CONNECTED`, `PG_FINISH`, `PG_FLUSH`, `PG_FRAME`, `PG_IO_FAILED`, `PG_KINDED`, `PG_KINDS`, `PG_KINDS_CACHED`, `PG_KINDS_UNCACHED`, `PG_KINDS_KEPT`, `PG_KINDS_UNKEPT`, `PG_NONCE_DRAWN`, `PG_NONCE_FAILED`, `PG_OP`, `PG_OPPED`, `PG_OUTCOME`, `PG_PLAN`, `PG_PROOF_FAILED`, `PG_RECEIVED`, `PG_RECORD`, `PG_SLOT_ASK`, `REPLY_WAIT`, `REPLY_WAIT_DONE`, `REPLY_SHUT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ReplyTimer` | `delayMs` | `number` | Delay (ms) |
| `RowStoreDriver` | `database` | `string` | Database |
| `RowStoreDriver` | `host` | `string` | Host |
| `RowStoreDriver` | `maxOpen` | `number` | Most sessions open at once |
| `RowStoreDriver` | `password` | `secret` | Password |
| `RowStoreDriver` | `pool` | `string` | Connection pool |
| `RowStoreDriver` | `poolIdleMs` | `number` | Pooled session idle limit (ms) |
| `RowStoreDriver` | `poolMax` | `number` | Idle sessions kept per URL |
| `RowStoreDriver` | `poolUses` | `number` | Asks per pooled session |
| `RowStoreDriver` | `port` | `number` | Port |
| `RowStoreDriver` | `queryCapabilities` | `QueryCapabilities` |  |
| `RowStoreDriver` | `readCacheMs` | `number` | Read cache time |
| `RowStoreDriver` | `readOnly` | `boolean` | Read-only sessions |
| `RowStoreDriver` | `recvBytes` | `number` | Read size |
| `RowStoreDriver` | `replyTimeoutMs` | `number` | Reply wait (ms) |
| `RowStoreDriver` | `sslmode` | `string` | SSL mode |
| `RowStoreDriver` | `statementTimeoutMs` | `number` | Statement timeout (ms) |
| `RowStoreDriver` | `url` | `string` | Connection URL |
| `RowStoreDriver` | `user` | `string` | User |
| `RowStoreDriver` | `writeCapabilities` | `WriteCapabilities` |  |

### `std-row-target`

the explicit address of one stored row, separate from the row's domain id. A target is { kind: singleton } (the entity's one row: a [runtime] entity's frame address, storage key "singleton") or { kind: key, key } (the row stored under key). ROW_TARGET_RESOLVE answers the storage key for a read or a write and echoes the domain id unchanged, so a domain id change never moves the storage key. A key target needs a nonempty key and a singleton target needs a [runtime] singleton entity; anything else is ROW_TARGET_REFUSED with the reason. Nothing is read or written here.

```clojure
uses RowTarget from "std/behaviors/std-row-target"
```

Entity: `TargetRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RowTargetResolver` | `ROW_TARGET_RESOLVE` | `ROW_TARGET_RESOLVED`, `ROW_TARGET_REFUSED` |

### `std-s3-server`

an S3-compatible object store served by the program itself over std-http-server, so a host keeps its own files and std-storage talks to it as to any S3 service. A request std-http-router handed off (its externalPrefixes name the prefix knob, /s3/ by default) is path-style: <prefix><bucket>/<key>. PUT stores the body, GET answers it with its content type, HEAD answers the content type with no body, DELETE removes it (204, also when it was absent). Every request but a GET or HEAD on a bucket the publicBuckets knob lists is checked with AWS Signature Version 4 through the composed std-sigv4 signer, either in the authorization header or as a presigned url (X-Amz-Algorithm, X-Amz-Credential, X-Amz-Date, X-Amz-Expires, X-Amz-SignedHeaders, X-Amz-Signature; refused once its expiry has passed): the access key id must be the one STORAGE_ACCESS_KEY_ID holds, the signature must be the one the secret access key credential gives for the request as received, and a PUT's x-amz-content-sha256 must be the SHA-256 of its body unless it is UNSIGNED-PAYLOAD. Objects live under the directory S3_DATA_DIR names, o/<bucket>/<key>, with their content type in m/<bucket>/<key>; a key with a .. segment or a leading slash is refused (400). A refusal answers the S3 XML error body (Error, Code, Message): 403 AccessDenied or SignatureDoesNotMatch, 404 NoSuchKey, 405 MethodNotAllowed, 400 InvalidRequest, 500 InternalError for a file the store could not write.

```clojure
uses S3Server from "std/behaviors/std-s3-server"
```

Entity: `S3ServerRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `S3Signer` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |
| `S3Route` | `S3_KEY_ID`, `S3_KEY_ID_UNREAD`, `ROUTE_EXTERNAL`, `S3_ROUTED`, `S3_PRESIGNED`, `SIGNED`, `SIGN_FAILED`, `S3_OBJECT_DIR_MADE`, `S3_META_DIR_MADE`, `S3_OBJECT_WRITTEN`, `S3_META_WRITTEN`, `S3_WRITE_FAILED`, `S3_META_READ`, `S3_OBJECT_READ`, `S3_MISSING`, `S3_OBJECT_REMOVED`, `S3_META_REMOVED`, `S3_REFUSE`, `REQUEST_ANSWERED`, `STREAM_CLOSED` | `S3_ROUTED`, `RESPOND`, `S3_SIGV4`, `S3_REFUSE`, `S3_PRESIGNED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `S3Signer` | `secretAccessKey` | `secret` | Secret access key credential |
| `S3Signer` | `stepOwner` | `string` |  |
| `S3Route` | `prefix` | `string` | Path prefix |
| `S3Route` | `publicBuckets` | `[string]` | Public buckets |

### `std-seed-instances`

writes the rows an app declares as an entity's authored `instances`, once, at boot. INIT reads the running program with program/self, builds one create per declared instance (an id-less instance takes `<Entity> Id N`, N counting the entity's id-less instances), and writes them one at a time. A row whose id already exists answers duplicate-id, which is counted as skipped and never overwrites the stored row. Stamps, `@now` defaults and field defaults are the ones a persist create gives. The store port is the kernel's; the decision to seed lives here, so a program that composes no seeding carries no authored rows. It needs no config: it seeds every entity of the program that declares `instances`. Compose once per program on a `boot` page: `uses SeedInstances from std/behaviors/std-seed-instances`, then `trait Seed = SeedInstances.traits.SeedInstances { }` (no entity rebind). InstancesSeeded { written, skipped, failed } fires when done; SeedInstancesFailed { error } fires when the program could not be read. It paints nothing, so it may sit on a boot page.

```clojure
uses SeedInstances from "std/behaviors/std-seed-instances"
```

Entity: `SeedInstancesRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SeedInstances` | `SeedProgramRead`, `SeedFailed`, `SeedNext`, `SeedRowWritten`, `SeedRowRefused` | `InstancesSeeded`, `SeedInstancesFailed`, `InstanceSeeding`, `SeedNext`, `SeedProgramRead`, `SeedRowWritten`, `SeedRowRefused`, `SeedFailed` |

### `std-semantic-index`

meaning search over the vectors stored on graph rows. SEMANTIC_INDEX embeds each indexed row from a config recipe (ordered parts of name, description, numbers and lists, each with its label) through std-llm and stores the vector and the embedded text on the row; it re-embeds on every call, so a caller indexes after every write. SEMANTIC_SEARCH embeds a query and answers the nearest rows by cosine, optionally pre-filtered by graph and node type, dropping hits below the search floor. SEMANTIC_CANONICAL looks each item up among the rows of other graphs and adopts the best match when its cosine reaches the canonical threshold. SEMANTIC_PAIRS embeds the texts that come without a vector (an item may carry the vector it was embedded with, so a caller that keeps vectors embeds only new or changed texts) and answers every pair at or above the pair floor, with the vectors it made. A text longer than the piece length is split at word boundaries into pieces, each piece is embedded and the text keeps the mean of its pieces' vectors, so no part of a long text is dropped; the piece length is the pieceChars knob. The embedding provider, model and origin are std-llm knobs set on the composed trait. One request runs at a time; a request that arrives meanwhile is refused with SEMANTIC_REJECTED.

```clojure
uses SemanticIndex from "std/behaviors/std-semantic-index"
```

Entity: `SemanticRow` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SemanticIndexLlm` | `LLM_GENERATE`, `LLM_CLASSIFY`, `LLM_SUMMARIZE`, `LLM_CLASSIFY_MANY`, `LLM_CHAT_SEND`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_WIRE_RESULT`, `LLM_CHAT_WIRE_FAILED`, `LLM_CHAT_WIRE_REFUSED`, `LLM_CHAT_WIRE_STREAM`, `LLM_FIRST_BYTE_ELAPSED`, `LLM_JEV_WIRE_RESULT`, `LLM_JEV_WIRE_FAILED`, `LLM_JEV_WIRE_REFUSED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_CHOOSE`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_REPLIED`, `LLM_JEV_CHECKED`, `LLM_EXTRACT`, `LLM_POINT`, `LLM_CALL_TOOLS`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_TURN`, `LLM_TOOLS_ANSWERED`, `LLM_TOOLS_REPORT`, `LLM_EMBED`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_EMBED_SEND`, `LLM_EMBED_WAITED`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE_RESULT`, `LLM_EMBED_WIRE_FAILED`, `LLM_EMBED_WIRE_REFUSED`, `LLM_CANCEL`, `LLM_EMBED_REPLIED`, `LLM_EMBED_ERROR`, `LLM_ENV_PROVIDER`, `LLM_ENV_BASE_PATH`, `LLM_ENV_MODEL`, `LLM_ENV_EMBED_PROVIDER`, `LLM_ENV_EMBED_BASE_PATH`, `LLM_ENV_EMBED_MODEL`, `LLM_ENV_FAILED` | `LLM_GENERATE_RESULT`, `LLM_USAGE_REPORTED`, `LLM_GENERATE_DELTA`, `LLM_REASONING_DELTA`, `LLM_CLASSIFY_RESULT`, `LLM_CLASSIFY_MANY_RESULT`, `LLM_SUMMARIZE_RESULT`, `LLM_EMBED_RESULT`, `LLM_CHOOSE_RESULT`, `LLM_EXTRACT_RESULT`, `LLM_POINT_RESULT`, `LLM_CALL_TOOLS_RESULT`, `LLM_TOOLS_REQUESTED`, `LLM_TOOLS_STEP`, `LLM_CANCELLED`, `LLM_FAILED`, `LLM_CACHE_WRITE_FAILED`, `LLM_FIRST_BYTE_START`, `LLM_FIRST_BYTE_STOP`, `LLM_CACHE_LOOKUP`, `LLM_CACHE_NEXT`, `LLM_CACHE_LOADED`, `LLM_CACHE_ABSENT`, `LLM_CACHE_STORE`, `LLM_EMBED_CACHE_LOOKUP`, `LLM_EMBED_CACHE_NEXT`, `LLM_EMBED_CACHE_LOADED`, `LLM_EMBED_CACHE_ABSENT`, `LLM_CACHE_STORED`, `LLM_CACHE_NOT_STORED`, `LLM_CHAT_SEND`, `LLM_CHAT_DISPATCH`, `LLM_CHAT_REPLIED`, `LLM_CHAT_HTTP_OK`, `LLM_CHAT_HTTP_FAILED`, `LLM_CHAT_STREAM_MSG`, `LLM_CHAT_HTTP_ERROR`, `LLM_CHAT_ERROR`, `LLM_CHAT_CONTENT`, `LLM_CHAT_STRIPPED`, `LLM_CHAT_JSON`, `LLM_CHAT_CHECKED`, `LLM_CHAT_VERDICTS`, `LLM_JEV_REPLIED`, `LLM_JEV_UNREACHABLE`, `LLM_JEV_CHECKED`, `LLM_TOOLS_SEND`, `LLM_TOOLS_DISPATCH`, `LLM_TOOLS_REPLIED`, `LLM_TOOLS_UNREACHABLE`, `LLM_TOOLS_TURN`, `LLM_TOOLS_REPORT`, `LLM_EMBED_SEND`, `LLM_EMBED_REPLIED`, `LLM_EMBED_WAIT`, `LLM_EMBED_DISPATCH`, `LLM_EMBED_WIRE`, `LLM_CHAT_WIRE`, `LLM_EMBED_WIRE_CANCEL`, `LLM_CHAT_WIRE_CANCEL`, `LLM_JEV_WIRE`, `LLM_EMBED_ERROR` |
| `SemIdxEmbedWait` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `SEMIDX_EMBED_WAITED`, `TIMER_DUE`, `KEYED_DUE` |
| `SemIdxEmbedRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |
| `SemIdxEmbedRequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `SemIdxEmbedRequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `SemIdxEmbedHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `SemIdxEmbedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `SemanticIndex` | `SEMANTIC_INDEX`, `SEMANTIC_CANONICAL`, `SEMANTIC_SEARCH`, `SEMANTIC_PAIRS`, `SemanticEmbedded`, `SemanticEmbedFailed`, `SemanticStoreFailed`, `SemanticPendingLoaded`, `SemanticPendingDeleted`, `SemanticStage`, `SemanticStaged`, `SemanticPendingFailed`, `SEMANTIC_PREPARE`, `SemanticResume`, `SemanticPairsReady`, `SemanticCanonicalNext`, `SemanticWritten`, `SemanticFetched` | `LLM_EMBED`, `SEMANTIC_INDEXED`, `SEMANTIC_RESULTS`, `SEMANTIC_CANONICAL_RESOLVED`, `SEMANTIC_PAIRS_RESULT`, `SEMANTIC_FAILED`, `SEMANTIC_REJECTED`, `SemanticStage`, `SemanticPairsReady`, `SemanticStaged`, `SemanticPendingFailed`, `SemanticPendingLoaded`, `SemanticPendingDeleted`, `SemanticResume`, `SEMANTIC_PREPARE`, `SemanticCanonicalNext`, `SemanticWritten`, `SemanticFetched`, `SemanticStoreFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SemanticIndexLlm` | `basePath` | `string` | Chat base path |
| `SemanticIndexLlm` | `cache` | `boolean` | Response cache |
| `SemanticIndexLlm` | `cacheControl` | `boolean` | Prompt cache control |
| `SemanticIndexLlm` | `cacheTtlMs` | `number` | Cache lifetime (ms) |
| `SemanticIndexLlm` | `contextReserve` | `number` | Room for the next call |
| `SemanticIndexLlm` | `contextTokens` | `number` | Context size |
| `SemanticIndexLlm` | `embedBasePath` | `string` | Embeddings base path |
| `SemanticIndexLlm` | `embedBatchMax` | `number` | Texts per embedding request |
| `SemanticIndexLlm` | `embedModel` | `string` | Embedding model |
| `SemanticIndexLlm` | `embedProvider` | `std-llm::LlmEmbedProvider` | Embedding provider |
| `SemanticIndexLlm` | `firstByteTimeoutMs` | `number` | First-byte timeout (ms) |
| `SemanticIndexLlm` | `firstToolChoice` | `string` | First tool call |
| `SemanticIndexLlm` | `fromEnv` | `boolean` | Settings from the environment |
| `SemanticIndexLlm` | `model` | `string` | Default chat model |
| `SemanticIndexLlm` | `parallelToolCalls` | `boolean` | Parallel tool calls |
| `SemanticIndexLlm` | `provider` | `std-llm::LlmProvider` | Chat provider |
| `SemanticIndexLlm` | `providerOrder` | `[string]` | Provider order |
| `SemanticIndexLlm` | `providerQuantizations` | `[string]` | Provider quantizations |
| `SemanticIndexLlm` | `providerSort` | `string` | Provider sort |
| `SemanticIndexLlm` | `reasoning` | `string` | Reasoning switch |
| `SemanticIndexLlm` | `reasoningEffort` | `string` | Reasoning effort |
| `SemanticIndexLlm` | `replayReasoning` | `boolean` | Send reasoning back |
| `SemanticIndexLlm` | `toolMaxTokens` | `number` | Tool call output limit |
| `SemanticIndexLlm` | `toolTemperature` | `number` | Tool-call temperature |
| `SemIdxEmbedWait` | `delayMs` | `number` | Delay (ms) |
| `SemIdxEmbedRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `SemIdxEmbedRequest` | `bytesType` | `string` | Bytes content type |
| `SemIdxEmbedRequest` | `formEncoding` | `string` | Form encoding |
| `SemIdxEmbedRequest` | `formType` | `string` | Form content type |
| `SemIdxEmbedRequest` | `hostEnv` | `string` | Host variable |
| `SemIdxEmbedRequest` | `jsonType` | `string` | JSON content type |
| `SemIdxEmbedRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `SemIdxEmbedRequest` | `nextMarkers` | `[string]` | Next markers |
| `SemIdxEmbedRequest` | `paginations` | `[string]` | Paginations |
| `SemIdxEmbedRequest` | `portEnv` | `string` | Port variable |
| `SemIdxEmbedRequest` | `queryEncoding` | `string` | Query encoding |
| `SemIdxEmbedRequest` | `textType` | `string` | Text content type |
| `SemIdxEmbedRequest` | `timeoutMs` | `number` | Request timeout |
| `SemIdxEmbedRequest` | `tlsEnv` | `string` | TLS variable |
| `SemIdxEmbedRequestDelay` | `delayMs` | `number` | Delay (ms) |
| `SemIdxEmbedRequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `SemIdxEmbedHttp` | `alpn` | `[string]` | ALPN |
| `SemIdxEmbedHttp` | `bodyMethods` | `[string]` | Body methods |
| `SemIdxEmbedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `SemIdxEmbedHttp` | `credential` | `secret` | Credential |
| `SemIdxEmbedHttp` | `credentialEncode` | `string` | Credential encode |
| `SemIdxEmbedHttp` | `credentialHeader` | `string` | Credential header |
| `SemIdxEmbedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `SemIdxEmbedHttp` | `credentialIn` | `string` | Credential placement |
| `SemIdxEmbedHttp` | `credentialName` | `string` | Credential name |
| `SemIdxEmbedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `SemIdxEmbedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `SemIdxEmbedHttp` | `credentialScope` | `string` | Credential scope |
| `SemIdxEmbedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `SemIdxEmbedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `SemIdxEmbedHttp` | `hexDigits` | `string` | Hex digits |
| `SemIdxEmbedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `SemIdxEmbedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `SemIdxEmbedHttp` | `lengthPattern` | `string` | Content length |
| `SemIdxEmbedHttp` | `maxBody` | `number` | Largest body |
| `SemIdxEmbedHttp` | `maxHead` | `number` | Largest head |
| `SemIdxEmbedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `SemIdxEmbedHttp` | `pool` | `string` | Connection pool |
| `SemIdxEmbedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `SemIdxEmbedHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `SemIdxEmbedHttp` | `recvBytes` | `number` | Read size |
| `SemIdxEmbedHttp` | `serverName` | `string` | Server name |
| `SemIdxEmbedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `SemIdxEmbedHttp` | `statusLinePattern` | `string` | Status line |
| `SemIdxEmbedHttp` | `stepOwner` | `string` |  |
| `SemIdxEmbedHttp` | `streams` | `[string]` | Streams |
| `SemIdxEmbedHttp` | `targetPattern` | `string` | Target |
| `SemIdxEmbedHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `SemIdxEmbedHttp` | `tokenPattern` | `string` | Token |
| `SemIdxEmbedHttp` | `valuePattern` | `string` | Header value |
| `SemanticIndex` | `canonicalMaxRows` | `number` | Canonical candidate cap |
| `SemanticIndex` | `canonicalNearest` | `boolean` | Canonical by nearest |
| `SemanticIndex` | `canonicalThreshold` | `number` | Canonical adoption threshold |
| `SemanticIndex` | `canonicalTypes` | `[string]` | Canonical node types |
| `SemanticIndex` | `indexedTypes` | `[string]` | Indexed node types |
| `SemanticIndex` | `maxK` | `number` | Largest search |
| `SemanticIndex` | `pairFloor` | `number` | Pair score floor |
| `SemanticIndex` | `partKeys` | `[[string]]` | Recipe part keys |
| `SemanticIndex` | `partKinds` | `[SemanticPartKind]` | Recipe part kinds |
| `SemanticIndex` | `partLabels` | `[string]` | Recipe part labels |
| `SemanticIndex` | `pieceChars` | `number` | Longest text sent as one piece |
| `SemanticIndex` | `searchFloor` | `number` | Search score floor |
| `SemanticIndex` | `searchK` | `number` | Search results wanted |
| `SemanticIndex` | `writeBatchMax` | `number` | Rows per vector write |

### `std-sequence-number`

gapless sequential numbers per scope (invoices, tickets, receipts). NEXT_NUMBER_REQUESTED { scope, requestId, label?, record? } hands out the next number of the scope, 1 for a scope never used, and answers NEXT_NUMBER_ISSUED { scope, requestId, number, formatted, id? }: `formatted` is the number left-padded with zeros to the width knob, prefixed by `<label>-` when the request names a label (label 2026, number 7 gives 2026-0007). One request runs at a time; one asked while another runs is queued and served after it in the order asked, each answering with its own requestId, and a failed request does not stop the queue. Retries are bounded by the maxRetries knob; when they run out, or the store fails, the request answers NEXT_NUMBER_FAILED { scope, requestId, error }. Two modes, chosen by the request: a request WITHOUT a record (or with an empty one) takes the number at once. The counter row is read, then taken with one conditional update that only succeeds while the row still holds the number that was read, so of two concurrent requests exactly one takes it and the other retries with the next number; a first request creates the row, and a duplicate-id on that create means another writer created it first, so the request reads again. The number is consumed when it is issued. A request WITH a non-empty `record` (the row the number belongs to, as text and number fields) stays gapless across a failed save: the atom reads the counter and then writes, in ONE `persist batch` whose targets are fixed by the recordEntity and numberField knobs, the claim row named scope-number, the counter's advance (an update, or a create for a new scope) and a create of the recordEntity row, which is the record with its numberField set to `formatted` and its id set to the claim id when the record carries none. With the recordMode knob set to update, that third write is an update of the existing recordEntity row named by the id the record carries (the record must carry one) instead of a create, so a row that already exists is numbered in the same batch. The batch lands whole or not at all, so a save that fails leaves the counter as it was; when another writer took the number first, the claim create fails the batch and the request reads again and tries the next number, within maxRetries. NEXT_NUMBER_ISSUED then follows the write, carrying the id of the created row. Headless.

```clojure
uses SequenceNumber from "std/behaviors/std-sequence-number"
```

Entity: `SequenceRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SequenceNumber` | `NEXT_NUMBER_REQUESTED`, `NEXT_NUMBER_DRAIN`, `CounterRead`, `CounterUnread`, `CounterCreated`, `CounterNotCreated`, `CounterTaken`, `CounterNotTaken`, `RecordSaved`, `RecordNotSaved` | `NEXT_NUMBER_ISSUED`, `NEXT_NUMBER_FAILED`, `NEXT_NUMBER_DRAIN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SequenceNumber` | `maxRetries` | `number` | Retries |
| `SequenceNumber` | `numberField` | `string` | Number field |
| `SequenceNumber` | `recordEntity` | `entity` | Record entity |
| `SequenceNumber` | `recordMode` | `string` | Record mode |
| `SequenceNumber` | `width` | `number` | Digits |

### `std-sigv4`

the AWS Signature Version 4 computation, one step and no state, shared by the side that signs (std-storage) and the side that checks (std-s3-server). SIGV4_SIGN { tag, method, path, query, headers, payloadHash, stamp, region, service, echo } takes the canonical path as it is sent (already percent-encoded), the query parameters and the headers to sign as raw name/value pairs, the payload hash (a hex SHA-256 or UNSIGNED-PAYLOAD), the x-amz-date stamp (YYYYMMDDTHHmmssZ), the region and the service. It encodes each query name and value with RFC 3986 unreserved characters only, sorts them, lower-cases and sorts the header names and trims their values, builds the canonical request and the string to sign, derives the signing key from the secret held in the credential the secretAccessKey knob names (the kernel resolves it inside hmac/sha, the program never holds it), and answers SIGV4_SIGNED { tag, signature, signedHeaders, canonicalQuery, scope, headers, echo } with the hex signature and the headers it signed, or SIGV4_FAILED { tag, message, echo }; echo is the asker's own name/value context, handed back unchanged so the asker keeps no state between the two when the credential is not held or a hash fails.

```clojure
uses Sigv4 from "std/behaviors/std-sigv4"
```

Entity: `SigV4Run` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SigV4Signer` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SigV4Signer` | `secretAccessKey` | `secret` | Secret access key credential |
| `SigV4Signer` | `stepOwner` | `string` |  |

### `std-social-graph`

anonymous peer matching and conversations. SOCIAL_TOUCH records that a member is on a node. SOCIAL_PEERS lists the members active on the node recently, each behind a 10 minute token and an anonymous handle, ranked by overlap with the caller's own concept set then by who is active now. SOCIAL_OPEN turns a token into a connection with badges; a connection with no activity for 7 days archives when it is read. Badge labels and message moderation are steps a std-llm composition answers: SOCIAL_BADGES_REQUESTED and SOCIAL_MODERATION_REQUESTED leave under a call key and a pending row, SOCIAL_BADGES_PROVIDED and SOCIAL_MODERATION_SCORED return echoing the key, so any number of requests may be outstanding at once.

```clojure
uses SocialGraph from "std/behaviors/std-social-graph"
```

Entity: `NodePresence` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SocialPresence` | `SOCIAL_TOUCH`, `SOCIAL_PEERS`, `PresenceStored`, `PeerFailed`, `PresenceLoaded`, `TokensDrawn`, `TokensStored` | `SOCIAL_TOUCHED`, `SOCIAL_PEERS_LISTED`, `SOCIAL_REJECTED`, `SOCIAL_FAILED`, `PresenceStored`, `PresenceLoaded`, `TokensDrawn`, `TokensStored`, `PeerFailed` |
| `SocialConnections` | `SOCIAL_OPEN`, `SOCIAL_OPEN_NAMED`, `SOCIAL_VIEW`, `SOCIAL_SET_BADGE`, `SOCIAL_SEND`, `REFETCH_PAGE`, `SOCIAL_BADGES_PROVIDED`, `SOCIAL_BADGES_FAILED`, `SOCIAL_MODERATION_SCORED`, `SOCIAL_MODERATION_FAILED`, `PendingDeleted`, `TokenDeleted`, `PendingStored`, `ConnFailed`, `TokenLoaded`, `NamedLoaded`, `BadgesReady`, `PendingLoaded`, `ModerationStored`, `ConnLoaded`, `ConnArchived`, `ConnReady`, `MessagesLoaded`, `ConnCreated`, `NamedReopened`, `BadgeStored`, `MessageCreated`, `ActivityStored` | `SOCIAL_OPENED`, `SOCIAL_VIEWED`, `SOCIAL_BADGE_SET`, `SOCIAL_SENT`, `SOCIAL_CONNECTION_REJECTED`, `SOCIAL_CONNECTION_FAILED`, `SOCIAL_BADGES_REQUESTED`, `SOCIAL_MODERATION_REQUESTED`, `PendingStored`, `PendingLoaded`, `PendingDeleted`, `TokenDeleted`, `TokenLoaded`, `BadgesReady`, `ConnCreated`, `ConnLoaded`, `NamedLoaded`, `NamedReopened`, `ConnArchived`, `ConnReady`, `MessagesLoaded`, `BadgeStored`, `MessageCreated`, `ActivityStored`, `ModerationStored`, `ConnFailed` |
| `SocialInviteAccept` | `SOCIAL_ACCEPT_INVITE`, `InviteLoaded`, `PeopleFailed`, `InviteAccepted` | `SOCIAL_ACCEPT_INVITE_RESULT`, `SOCIAL_PEOPLE_FAILED`, `InviteLoaded`, `InviteAccepted`, `PeopleFailed` |
| `SocialPeople` | `SOCIAL_INVITE`, `SOCIAL_CONTACTS`, `SOCIAL_REMOVE_CONTACT`, `SOCIAL_FOLLOW`, `SOCIAL_UNFOLLOW`, `SOCIAL_FOLLOWING`, `SOCIAL_FOLLOWERS`, `SOCIAL_SET_PROFILE`, `SOCIAL_PROFILES`, `InviteTokenDrawn`, `PeopleFailed`, `ContactCreated`, `ContactsLoaded`, `RemoveLoaded`, `FollowingLoaded`, `FollowersLoaded`, `ProfilesLoaded`, `FollowStored`, `UnfollowStored`, `ProfileStored`, `ContactRemoved` | `SOCIAL_INVITE_RESULT`, `SOCIAL_CONTACTS_RESULT`, `SOCIAL_REMOVE_CONTACT_RESULT`, `SOCIAL_FOLLOW_RESULT`, `SOCIAL_UNFOLLOW_RESULT`, `SOCIAL_FOLLOWING_RESULT`, `SOCIAL_FOLLOWERS_RESULT`, `SOCIAL_SET_PROFILE_RESULT`, `SOCIAL_PROFILES_RESULT`, `SOCIAL_PEOPLE_FAILED`, `InviteTokenDrawn`, `ContactCreated`, `ContactsLoaded`, `RemoveLoaded`, `ContactRemoved`, `FollowStored`, `UnfollowStored`, `FollowingLoaded`, `FollowersLoaded`, `ProfileStored`, `ProfilesLoaded`, `PeopleFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SocialPresence` | `activeNowMinutes` | `number` | Active-now minutes |
| `SocialPresence` | `epoch` | `instant` |  |
| `SocialPresence` | `maxPeerRows` | `number` | Peers read per node |
| `SocialPresence` | `nodeKinds` | `[string]` | Node kinds |
| `SocialPresence` | `peerWindowDays` | `number` | Peer window in days |
| `SocialPresence` | `tokenBytes` | `number` | Peer token size in bytes |
| `SocialPresence` | `tokenTtlMs` | `number` | Peer token lifetime in milliseconds |
| `SocialConnections` | `badgesFromLlm` | `boolean` | Badges from a model |
| `SocialConnections` | `dormantDays` | `number` | Dormant days |
| `SocialConnections` | `epoch` | `instant` |  |
| `SocialConnections` | `flagThreshold` | `number` | Flag threshold |
| `SocialConnections` | `moderationFromLlm` | `boolean` | Moderate with a model |
| `SocialConnections` | `pageSize` | `number` | Messages per page |
| `SocialInviteAccept` | `stepOwner` | `string` |  |
| `SocialPeople` | `epoch` | `instant` |  |
| `SocialPeople` | `maxRows` | `number` | Rows read per request |
| `SocialPeople` | `tokenBytes` | `number` | Invite token size in bytes |

### `std-storage`

S3-compatible object storage over SigV4-signed HTTP, signed in .lolo and sent through the composed std-http-keyed under keyed std-retry and std-timeout, so every call (upload, batch item, download, list, delete, presigned url) runs on its own row under its own key and concurrent calls stay independent. The host comes from the STORAGE_S3_HOST environment variable (granted as an env-anchored net entry, read at boot) and the signing region from STORAGE_S3_REGION (the region knob when unset), so a virtual-hosted bucket host, a regional endpoint or an emulator is a deployment setting. STORAGE_UPLOAD stores one object (a file payload with a base64 data URL, or a key + content pair), STORAGE_UPLOAD_MANY stores a batch one after another, STORAGE_DOWNLOAD returns an object as base64, STORAGE_LIST lists keys, STORAGE_DELETE removes one, STORAGE_GET_SIGNED_URL presigns a get or put url. A request that reaches the store is retried on 429, 500, 502, 503, 504, a timeout or a transport failure: three attempts in all, 100 then 200 ms apart, each attempt signed again with a fresh date. Every action answers with its result event, or STORAGE_FAILED ({code, message}). One signing step (STORAGE_SIGN, STORAGE_SIGN_KEY, STORAGE_SIGN_KEYED) builds the canonical request, the string to sign and the signature for every request and every presigned url; the secret access key never enters program data, it is a credential slot of hmac/sha. The StorageClient tls and port knobs and the StorageHttp tls and port must agree, since the signed host header is the host the client sends. A declared input (STORAGE_UPLOAD, STORAGE_UPLOAD_MANY, STORAGE_DOWNLOAD, STORAGE_LIST, STORAGE_DELETE, STORAGE_GET_SIGNED_URL) is any outside client's ask, so it runs only within the composer's client policy: a signed-in viewer (clientSignIn), an operation clientOps lists, the bucket knob's bucket, and keys under clientKeyPrefix; anything else answers STORAGE_FAILED STORAGE_REFUSED. The program's own writes use the internal STORAGE_DO_* events, which a client cannot send (the client traits are server-run; G-CROSS-959).

```clojure
uses Storage from "std/behaviors/std-storage"
```

Entity: `StorageObject` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StorageSigner` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |
| `StorageKeyed` | `STORAGE_NET_SEND`, `STORAGE_NET_CANCEL`, `KEY_REFUSED` | `STORAGE_NET_KEY_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `StorageHttp` | `HC_CLOSED`, `STORAGE_NET_ROW_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `STORAGE_NET_ROW_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `STORAGE_NET_REPLIED`, `HTTP_STREAM_EVENT`, `STORAGE_NET_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `StorageTimeout` | `STORAGE_CLOCK_START`, `STORAGE_CLOCK_SUCCEEDED`, `STORAGE_CLOCK_FAILED`, `STORAGE_CLOCK_CANCEL`, `STORAGE_CLOCK_TIMER_DUE` | `STORAGE_CLOCK_STARTED`, `STORAGE_CLOCK_COMPLETED`, `STORAGE_CLOCK_ASK_FAILED`, `STORAGE_CLOCK_TIMED_OUT`, `STORAGE_CLOCK_TIMER_DUE` |
| `StorageRetry` | `STORAGE_RUN_START`, `STORAGE_RUN_SUCCEEDED`, `STORAGE_RUN_FAILED`, `STORAGE_RUN_CANCEL`, `STORAGE_RUN_TIMER_DUE` | `STORAGE_RUN_ATTEMPT`, `STORAGE_RUN_SCHEDULED`, `STORAGE_RUN_COMPLETED`, `STORAGE_RUN_GAVE_UP`, `STORAGE_RUN_TIMER_DUE` |
| `StorageClient` | `STORAGE_UPLOAD`, `STORAGE_UPLOAD_MANY`, `STORAGE_DOWNLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_GET_SIGNED_URL`, `STORAGE_DO_UPLOAD`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL` | `STORAGE_UPLOADED_MANY`, `STORAGE_FAILED`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_UPLOAD`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL`, `STORAGE_REQUEST` |
| `StorageGate` | `STORAGE_ENV_HOST`, `STORAGE_ENV_HOST_UNREAD`, `STORAGE_ENV_REGION`, `STORAGE_ENV_REGION_UNREAD`, `STORAGE_ENV_KEY_ID`, `STORAGE_ENV_KEY_ID_UNREAD`, `STORAGE_ENV_PUBLIC`, `STORAGE_ENV_PUBLIC_UNREAD`, `STORAGE_REQUEST` | `STORAGE_FAILED`, `STORAGE_READY` |
| `StorageCall` | `STORAGE_CALL_READY`, `STORAGE_ATTEMPT`, `STORAGE_GAVE_UP`, `STORAGE_PUT_REPLIED`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_DOWNLOAD_REPLIED`, `STORAGE_LIST_REPLIED`, `STORAGE_DELETE_REPLIED`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_HTTP_FAILED`, `STORAGE_SIGN_FAILED`, `STORAGE_CLEAR`, `STORAGE_SIGN`, `STORAGE_SIGNED`, `STORAGE_SIGV4_FAILED` | `STORAGE_UPLOADED`, `STORAGE_DOWNLOADED`, `STORAGE_LISTED`, `STORAGE_DELETED`, `STORAGE_SIGNED_URL`, `STORAGE_FAILED`, `STORAGE_BATCH_DONE`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_SIGN_FAILED`, `STORAGE_SIGN`, `STORAGE_SIGV4`, `STORAGE_HTTP_SEND`, `STORAGE_RETRY_START`, `STORAGE_RETRY_FAILED`, `STORAGE_RETRY_END`, `STORAGE_CLEAR` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StorageSigner` | `secretAccessKey` | `secret` | Secret access key credential |
| `StorageSigner` | `stepOwner` | `string` |  |
| `StorageKeyed` | `stepOwner` | `string` |  |
| `StorageHttp` | `alpn` | `[string]` | ALPN |
| `StorageHttp` | `bodyMethods` | `[string]` | Body methods |
| `StorageHttp` | `chunkSizePattern` | `string` | Chunk size |
| `StorageHttp` | `credential` | `secret` | Credential |
| `StorageHttp` | `credentialEncode` | `string` | Credential encode |
| `StorageHttp` | `credentialHeader` | `string` | Credential header |
| `StorageHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `StorageHttp` | `credentialIn` | `string` | Credential placement |
| `StorageHttp` | `credentialName` | `string` | Credential name |
| `StorageHttp` | `credentialOptional` | `boolean` | Credential optional |
| `StorageHttp` | `credentialPrefix` | `string` | Credential prefix |
| `StorageHttp` | `credentialScope` | `string` | Credential scope |
| `StorageHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `StorageHttp` | `framingHeaders` | `[string]` | Framing headers |
| `StorageHttp` | `hexDigits` | `string` | Hex digits |
| `StorageHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `StorageHttp` | `keepAlive` | `boolean` | Keep the connection |
| `StorageHttp` | `lengthPattern` | `string` | Content length |
| `StorageHttp` | `maxBody` | `number` | Largest body |
| `StorageHttp` | `maxHead` | `number` | Largest head |
| `StorageHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `StorageHttp` | `pool` | `string` | Connection pool |
| `StorageHttp` | `poolUses` | `number` | Calls per pooled socket |
| `StorageHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `StorageHttp` | `recvBytes` | `number` | Read size |
| `StorageHttp` | `serverName` | `string` | Server name |
| `StorageHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `StorageHttp` | `statusLinePattern` | `string` | Status line |
| `StorageHttp` | `stepOwner` | `string` |  |
| `StorageHttp` | `streams` | `[string]` | Streams |
| `StorageHttp` | `targetPattern` | `string` | Target |
| `StorageHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `StorageHttp` | `tokenPattern` | `string` | Token |
| `StorageHttp` | `valuePattern` | `string` | Header value |
| `StorageTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `StorageTimeout` | `stepOwner` | `string` |  |
| `StorageTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `StorageRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `StorageRetry` | `maxAttempts` | `number` | Maximum attempts |
| `StorageRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `StorageRetry` | `multiplier` | `number` | Backoff multiplier |
| `StorageRetry` | `stepOwner` | `string` |  |
| `StorageClient` | `bucket` | `string` | Default bucket |
| `StorageClient` | `clientKeyPrefix` | `string` | Keys a client may touch |
| `StorageClient` | `clientOps` | `[string]` | What a client may do |
| `StorageClient` | `clientSignIn` | `boolean` | Clients must be signed in |
| `StorageClient` | `stepOwner` | `string` |  |
| `StorageGate` | `hostEnv` | `string` | Host variable |
| `StorageGate` | `keyIdEnv` | `string` | Access key id variable |
| `StorageGate` | `port` | `number` | Port |
| `StorageGate` | `publicUrlEnv` | `string` | Public url variable |
| `StorageGate` | `region` | `string` | Signing region |
| `StorageGate` | `regionEnv` | `string` | Region variable |
| `StorageGate` | `stepOwner` | `string` |  |
| `StorageGate` | `tls` | `boolean` | TLS |
| `StorageCall` | `bucketPublic` | `boolean` | Is the bucket itself publicly readable? |
| `StorageCall` | `pathPrefix` | `string` | Path prefix |
| `StorageCall` | `pathStyle` | `boolean` | Bucket in the path |
| `StorageCall` | `stepOwner` | `string` |  |

### `std-store-copy-run`

the copy logic of `orb store copy <from.lolo> <to.lolo>` (spec/store/store-copy.lolo), one orbital with no store driver of its own: it reads both programs by their paths (program/read with resolve). Each side's location is the one its own program declares on the driver trait of the orbital its header `store` names (the trait whose config declares queryCapabilities, as the kernel finds it): the source must bind a Firestore driver with fromEnv true (its projectId, databaseId and root ride every Firestore ask, and the environment of the run overrides project, database and auth as it does for the app), the destination a Postgres driver whose host and port equal config.pgHost and config.pgPort (its url rides every Postgres ask, so each app lands in its own database). Every persistent non-browser entity of the destination (once per entity name; name, declared collection, stored fields without the @intrinsic and @derived ones, declared @index paths) is read from the collection the source declares for the same entity name (an entity the source does not declare fails), and collections no program declares are never read. Per entity it asks for the typed table (PG_ENSURE), reads Firestore pages of config.pageSize rows ordered by id (FS_QUERY) and upserts each page by id in one atomic batch (PG_WRITE), one ask at a time. A failed ensure, read or write is reported against the entity and counted. The check asks each side for the exact row count and the first config.sampleSize ids and compares those rows field by field over the stored fields; any failure or mismatch answers 500, else 200; a destination with no persistent entity answers 200 with nothing copied. The std-store-copy organism (cli/organisms) wires the asks and replies to the two drivers.

```clojure
uses StoreCopyRun from "std/behaviors/std-store-copy-run"
```

Entity: `StoreCopyRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ArgsCli` | `ARGS_PARSE` | `ARGS_PARSED` |
| `StoreCopy` | `COPY_CALLED`, `COPY_ARGS_DONE`, `COPY_READ_FILE`, `COPY_READ_FAILED`, `COPY_FROM_RESOLVED`, `COPY_RESOLVED`, `COPY_TABLE_NEXT`, `COPY_TABLE_BEGIN`, `COPY_TABLE_DONE`, `PG_ENSURED`, `PG_FAILED`, `FS_PAGE`, `FS_FAILED`, `PG_WRITTEN`, `COPY_CHECK_NEXT`, `COPY_CHECK_BEGIN`, `PG_PAGE`, `COPY_COMPARE` | `COPY_ANSWERED`, `COPY_ARGS_PARSE`, `COPY_READ_FILE`, `COPY_TABLE_NEXT`, `COPY_TABLE_BEGIN`, `COPY_CHECK_BEGIN`, `COPY_TABLE_DONE`, `COPY_CHECK_NEXT`, `COPY_COMPARE`, `PG_ENSURE`, `PG_WRITE`, `PG_QUERY`, `FS_QUERY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StoreCopy` | `pageSize` | `number` | Page size |
| `StoreCopy` | `pgHost` | `string` | Postgres host |
| `StoreCopy` | `pgPort` | `number` | Postgres port |
| `StoreCopy` | `sampleSize` | `number` | Sample size |

### `std-store-migration`

one declared conversion of the stored rows of one entity, for a release that changes a stored field (P-070, G-CROSS-850). An app composes it once per changed field, bound to that entity (`trait LeaveStartMigration = Migration.traits.StoreMigration -> LeaveRequestRecord { config { field: "startDate", kind: date } }`) on a boot page. MIGRATE reads the rows raw with `store/sample` (a program-session-only read that returns a row the new declaration no longer fits instead of refusing it), converts the cells it must change and writes them with one `persist batch` of updates on the bound entity. `map` replaces each stored value listed in `values` with its new value, `date` keeps the date of a stored datetime text (`2026-11-23T07:00:00.000Z` becomes `2026-11-23`), `rename` copies the field into `renameTo` and clears it, and `lookup` sets a field to the id of the row of another entity whose field equals this row's field (one read of that entity, exact equality, a row already set or without a single match is left alone and counted unmatched). A cell that is neither already converted nor convertible (a map value not listed, a date that is no datetime text) is not guessed: the migration fails and names the rows. Nothing to change writes nothing, so running it again is harmless. A table holding `limit` rows or more is refused, never half converted. Outcomes are announced: MIGRATED { changed } or MIGRATION_FAILED { error, ids }.

```clojure
uses StoreMigration from "std/behaviors/std-store-migration"
```

Entity: `StoreMigrationRow` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StoreMigration` | `WRITTEN`, `WRITE_FAILED`, `MIGRATE`, `TARGETS_SAMPLED`, `SAMPLE_REFUSED`, `ROWS_SAMPLED`, `SAMPLED` | `MIGRATE`, `MIGRATED`, `MIGRATION_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StoreMigration` | `field` | `string` | Field |
| `StoreMigration` | `kind` | `string` | Conversion |
| `StoreMigration` | `limit` | `number` | Most rows read |
| `StoreMigration` | `lookup` | `StoreLookupSpec` | Lookup |
| `StoreMigration` | `renameTo` | `string` | Rename to |
| `StoreMigration` | `runOnBoot` | `boolean` | Run on boot |
| `StoreMigration` | `values` | `[StoreMigrationPair]` | Value map |

### `std-store-seed-run`

the seed logic of `orb store seed <app.lolo|app.orb> [--count N] [--seed S]`: it reads the app's program by its path, asks std-mock-seed to plan the app's whole declared mock dataset in one run (identity store first, every relation linked inside the run), then for each planned entity in store order ensures the typed Postgres table and upserts its rows, all as this command's own store session, with no viewer and no page visit. The destination is the Postgres database the app's own driver binds (its url); that driver must bind config.pgHost and config.pgPort. Re-running upserts the same ids.

```clojure
uses StoreSeedRun from "std/behaviors/std-store-seed-run"
```

Entity: `StoreSeedRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ArgsCli` | `ARGS_PARSE` | `ARGS_PARSED` |
| `StoreSeed` | `SEED_CALLED`, `SEED_ARGS_DONE`, `SEED_READ_FILE`, `SEED_READ_FAILED`, `SEED_RESOLVED`, `SEED_PLANNED`, `SEED_PLAN_FAILED`, `SEED_TABLE_NEXT`, `PG_ENSURED`, `PG_FAILED`, `SEED_WRITE_NEXT`, `PG_WRITTEN` | `SEED_ANSWERED`, `SEED_ARGS_PARSE`, `SEED_READ_FILE`, `SEED_PLAN`, `SEED_TABLE_NEXT`, `SEED_WRITE_NEXT`, `PG_ENSURE`, `PG_WRITE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StoreSeed` | `pageSize` | `number` | Page size |
| `StoreSeed` | `pgHost` | `string` | Postgres host |
| `StoreSeed` | `pgPort` | `number` | Postgres port |

---

← [Codecs](../../reference/behaviors/codec.md) · [Flow](../../reference/behaviors/flow.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/store)
