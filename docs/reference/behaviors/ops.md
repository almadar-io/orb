<!-- Generated from the Orb site docs (/docs/reference/behaviors/ops) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Operations

50 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-analytics`

cookieless first-party analytics for one page: on entry it reports a pageview of `path` to the collector at `endpoint`, and each TRACK it hears reports a named event (a download, a sign-up) with its properties. The page host, referrer and screen width are read in the browser and each report goes out as a one text/plain POST through the host fetch (os/fetch; the collector must answer CORS for the page origin, and a report still in flight when the page unloads may be lost); a local host or an `endpoint` that is not an absolute http(s) URL in the egress list sends nothing or fails. Compose one per tracked page, listed in that page's traits.

```clojure
uses Analytics from "std/behaviors/std-analytics"
```

Entity: `AnalyticsRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Analytics` | `TRACK`, `ANALYTICS_PAGEVIEW`, `ANALYTICS_PAGEVIEW_FACTS`, `ANALYTICS_TRACK`, `ANALYTICS_TRACK_FACTS`, `ANALYTICS_SENT`, `ANALYTICS_SEND_FAILED`, `ANALYTICS_FACTS_FAILED`, `REPORTED`, `ANALYTICS_FAILED` | `REPORTED`, `REPORT_FAILED`, `ANALYTICS_FAILED`, `ANALYTICS_PAGEVIEW`, `ANALYTICS_TRACK`, `ANALYTICS_PAGEVIEW_FACTS`, `ANALYTICS_TRACK_FACTS`, `ANALYTICS_FACTS_FAILED`, `ANALYTICS_SENT`, `ANALYTICS_SEND_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Analytics` | `domain` | `string` | Site |
| `Analytics` | `endpoint` | `url` | Collector endpoint |
| `Analytics` | `path` | `string` | Page path |

### `std-analytics-board`

the Almadar sites' traffic as one board: pageviews, unique visitors, top pages and top referrers of the last windowDays days, read from the production collector's events. The stats are std-analytics-stats' AnalyticsStats, composed over an AnalyticsEvent bound to a Firestore driver (std-firestore, token auth) on the collector's database (project kflow-b3a39, database analytics, collection analyticsEvents, ts in epoch milliseconds). BOARD_OPEN first makes sure the host credential store holds a Google access token (std-gcloud-token, gcloud's Application Default Credentials), then asks for the stats; a missing token is said on the board. Refresh and Try again read the same window again.

```clojure
uses AnalyticsBoard from "std/behaviors/std-analytics-board"
```

Entity: `AnalyticsCollector` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AnalyticsBoard` | `BOARD_OPEN`, `AB_TOKEN_READY`, `AB_TOKEN_MISSING` | `AB_TOKEN_ENSURE`, `AB_STATS`, `AB_PENDING` |
| `AnalyticsStats` | `ANALYTICS_STATS`, `AS_RANGE`, `AS_SITE`, `AS_REFRESH`, `ANALYTICS_STATS_PENDING`, `AS_READY`, `AS_FAILED` | `ANALYTICS_STATS_RESULT`, `ANALYTICS_STATS_FAILED`, `ANALYTICS_STATS`, `AS_READ` |
| `AnalyticsStatsRead` | `AS_READ`, `AS_LOADED`, `AS_UNREADABLE` | `AS_ITEMS`, `AS_READY`, `AS_FAILED` |
| `AnalyticsKpisModel` | `ITEMS_LOADED` | `STATS_SCENE` |
| `AnalyticsKpis` | `STATS_SCENE` | none |
| `AnalyticsDailyModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsDaily` | `GRAPH_SCENE` | none |
| `AnalyticsTopPagesModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsTopPages` | `GRAPH_SCENE` | none |
| `AnalyticsReferrersModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsReferrers` | `GRAPH_SCENE` | none |
| `AnalyticsCountriesModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsCountries` | `GRAPH_SCENE` | none |
| `AnalyticsRangeModel` | `DATE_RANGE_PRESET`, `RANGE_PICKED` | `DATE_RANGE_CHANGED`, `DATE_RANGE_SCENE` |
| `AnalyticsRange` | `DATE_RANGE_SCENE`, `OPEN_DATE_RANGE` | `DATE_RANGE_PRESET`, `DATE_RANGE_CHANGED` |
| `AnalyticsBoardToken` | `GCLOUD_TOKEN_ENSURE`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` | `AB_TOKEN_READY`, `AB_TOKEN_MISSING`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` |
| `AnalyticsRowsFirestoreHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `AnalyticsRowsFirestoreHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `AnalyticsRowsFirestoreTokenHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `AnalyticsRowsFirestoreTokenHttp` | `HC_CLOSED`, `FS_TOKEN_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `FS_TOKEN_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `FS_TOKEN_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `AnalyticsRowsFirestoreTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `AnalyticsRowsRowStoreDriver` | `ROWS_ENSURE_INDEXES`, `ROW_READ`, `ROW_LIST`, `ROWS_QUERY`, `ROWS_WRITE`, `FS_ENV`, `FS_ENV_PROJECT`, `FS_ENV_DATABASE`, `FS_ENV_AUTH`, `FS_ENV_FAILED`, `FS_GO`, `FS_ROW_READ`, `FS_ROW_LIST`, `FS_ROWS_QUERY`, `FS_ROWS_WRITE`, `FS_SEND`, `FS_SA_DISPATCH`, `FS_SA_FAILED`, `FS_SA_CONNECTED`, `FS_SA_CONNECT_FAILED`, `FS_REPLIED`, `FS_UNREACHABLE`, `FS_ERRORED`, `FS_PARSED`, `FS_PLANNED`, `FS_PAGE`, `FS_BEGIN`, `FS_APPLY`, `FS_APPLIED` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `ROWS_INDEXES_ENSURED`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `FS_WIRE`, `FS_SEND`, `FS_ENV`, `FS_GO`, `FS_ROW_READ`, `FS_ROW_LIST`, `FS_ROWS_QUERY`, `FS_ROWS_WRITE`, `FS_PLANNED`, `FS_PARSED`, `FS_ERRORED`, `FS_BEGIN`, `FS_APPLY`, `FS_APPLIED`, `FS_PAGE`, `FS_TOKEN_SEND`, `FS_HTTP_SEND`, `FS_SA_DISPATCH`, `FS_SA_CONNECTED`, `FS_SA_CONNECT_FAILED`, `FS_UNREACHABLE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AnalyticsStats` | `allSitesLabel` | `string` | Every-site option |
| `AnalyticsStats` | `bodyContent` | `render-ui` | Body content tree |
| `AnalyticsStats` | `epoch` | `instant` | Epoch |
| `AnalyticsStats` | `icon` | `icon` | Icon |
| `AnalyticsStats` | `loadOnInit` | `boolean` | Load when opened |
| `AnalyticsStats` | `title` | `string` | Title |
| `AnalyticsStats` | `windowDays` | `number` | Days of history |
| `AnalyticsStatsRead` | `maxRows` | `number` | Events per stats read |
| `AnalyticsKpisModel` | `metrics` | `[std-stats::MetricSpec]` | Metrics |
| `AnalyticsKpisModel` | `rowEntity` | `entity` | Row entity |
| `AnalyticsKpis` | `bodyContent` | `render-ui` | Body content tree |
| `AnalyticsKpis` | `heroMetricBodyContent` | `render-ui` | Hero metric body content tree |
| `AnalyticsKpis` | `kpiTilesBodyContent` | `render-ui` | KPI tiles body content tree |
| `AnalyticsKpis` | `metricLabels` | `[string]` | Metric labels |
| `AnalyticsKpis` | `minCardWidth` | `number` | Narrowest stat card (px) |
| `AnalyticsKpis` | `sparklineRowBodyContent` | `render-ui` | Sparkline row body content tree |
| `AnalyticsKpis` | `statLook` | `string` | Stat display look |
| `AnalyticsKpis` | `statsLook` | `string` | Stats look |
| `AnalyticsKpis` | `theme` | `string` | Theme |
| `AnalyticsKpis` | `title` | `string` | Section title |
| `AnalyticsKpis` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsDailyModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsDailyModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsDailyModel` | `chartType` | `string` | Chart type |
| `AnalyticsDailyModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsDailyModel` | `epoch` | `instant` | Epoch |
| `AnalyticsDailyModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsDailyModel` | `filterValue` | `string` | Equals |
| `AnalyticsDailyModel` | `height` | `number` | Chart height |
| `AnalyticsDailyModel` | `limit` | `number` | Top N |
| `AnalyticsDailyModel` | `look` | `string` | Chart look |
| `AnalyticsDailyModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsDailyModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsDailyModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsDailyModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsDailyModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsDailyModel` | `showValues` | `boolean` | Show values |
| `AnalyticsDailyModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsDailyModel` | `sortField` | `string` | Sort by |
| `AnalyticsDailyModel` | `stack` | `string` | Stacking |
| `AnalyticsDailyModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsDailyModel` | `timeField` | `string` | Date field |
| `AnalyticsDailyModel` | `valueField` | `string` | Value field |
| `AnalyticsDaily` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsDaily` | `drillEvent` | `event` | Drill event |
| `AnalyticsDaily` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsDaily` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsDaily` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsDaily` | `subtitle` | `string` | Subtitle |
| `AnalyticsDaily` | `title` | `string` | Title |
| `AnalyticsDaily` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsTopPagesModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsTopPagesModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsTopPagesModel` | `chartType` | `string` | Chart type |
| `AnalyticsTopPagesModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsTopPagesModel` | `epoch` | `instant` | Epoch |
| `AnalyticsTopPagesModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsTopPagesModel` | `filterValue` | `string` | Equals |
| `AnalyticsTopPagesModel` | `height` | `number` | Chart height |
| `AnalyticsTopPagesModel` | `limit` | `number` | Top N |
| `AnalyticsTopPagesModel` | `look` | `string` | Chart look |
| `AnalyticsTopPagesModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsTopPagesModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsTopPagesModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsTopPagesModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsTopPagesModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsTopPagesModel` | `showValues` | `boolean` | Show values |
| `AnalyticsTopPagesModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsTopPagesModel` | `sortField` | `string` | Sort by |
| `AnalyticsTopPagesModel` | `stack` | `string` | Stacking |
| `AnalyticsTopPagesModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsTopPagesModel` | `timeField` | `string` | Date field |
| `AnalyticsTopPagesModel` | `valueField` | `string` | Value field |
| `AnalyticsTopPages` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsTopPages` | `drillEvent` | `event` | Drill event |
| `AnalyticsTopPages` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsTopPages` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsTopPages` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsTopPages` | `subtitle` | `string` | Subtitle |
| `AnalyticsTopPages` | `title` | `string` | Title |
| `AnalyticsTopPages` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsReferrersModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsReferrersModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsReferrersModel` | `chartType` | `string` | Chart type |
| `AnalyticsReferrersModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsReferrersModel` | `epoch` | `instant` | Epoch |
| `AnalyticsReferrersModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsReferrersModel` | `filterValue` | `string` | Equals |
| `AnalyticsReferrersModel` | `height` | `number` | Chart height |
| `AnalyticsReferrersModel` | `limit` | `number` | Top N |
| `AnalyticsReferrersModel` | `look` | `string` | Chart look |
| `AnalyticsReferrersModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsReferrersModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsReferrersModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsReferrersModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsReferrersModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsReferrersModel` | `showValues` | `boolean` | Show values |
| `AnalyticsReferrersModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsReferrersModel` | `sortField` | `string` | Sort by |
| `AnalyticsReferrersModel` | `stack` | `string` | Stacking |
| `AnalyticsReferrersModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsReferrersModel` | `timeField` | `string` | Date field |
| `AnalyticsReferrersModel` | `valueField` | `string` | Value field |
| `AnalyticsReferrers` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsReferrers` | `drillEvent` | `event` | Drill event |
| `AnalyticsReferrers` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsReferrers` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsReferrers` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsReferrers` | `subtitle` | `string` | Subtitle |
| `AnalyticsReferrers` | `title` | `string` | Title |
| `AnalyticsReferrers` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsCountriesModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsCountriesModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsCountriesModel` | `chartType` | `string` | Chart type |
| `AnalyticsCountriesModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsCountriesModel` | `epoch` | `instant` | Epoch |
| `AnalyticsCountriesModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsCountriesModel` | `filterValue` | `string` | Equals |
| `AnalyticsCountriesModel` | `height` | `number` | Chart height |
| `AnalyticsCountriesModel` | `limit` | `number` | Top N |
| `AnalyticsCountriesModel` | `look` | `string` | Chart look |
| `AnalyticsCountriesModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsCountriesModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsCountriesModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsCountriesModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsCountriesModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsCountriesModel` | `showValues` | `boolean` | Show values |
| `AnalyticsCountriesModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsCountriesModel` | `sortField` | `string` | Sort by |
| `AnalyticsCountriesModel` | `stack` | `string` | Stacking |
| `AnalyticsCountriesModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsCountriesModel` | `timeField` | `string` | Date field |
| `AnalyticsCountriesModel` | `valueField` | `string` | Value field |
| `AnalyticsCountries` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsCountries` | `drillEvent` | `event` | Drill event |
| `AnalyticsCountries` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsCountries` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsCountries` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsCountries` | `subtitle` | `string` | Subtitle |
| `AnalyticsCountries` | `title` | `string` | Title |
| `AnalyticsCountries` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsRangeModel` | `initialDays` | `number` | Initial preset |
| `AnalyticsRange` | `buttonLabel` | `string` | Trigger button |
| `AnalyticsRange` | `event` | `event` | Change event |
| `AnalyticsRange` | `fromLabel` | `string` | Start-date label |
| `AnalyticsRange` | `presets` | `[std-date-range::DateRangePreset]` | Preset ranges |
| `AnalyticsRange` | `toLabel` | `string` | End-date label |
| `AnalyticsBoardToken` | `clientId` | `secret` | OAuth client id credential |
| `AnalyticsBoardToken` | `clientSecret` | `secret` | OAuth client secret credential |
| `AnalyticsBoardToken` | `refreshToken` | `secret` | Refresh token credential |
| `AnalyticsBoardToken` | `token` | `secret` | Access token credential |
| `AnalyticsBoardToken` | `tokenUrl` | `url` | Token endpoint |
| `AnalyticsRowsFirestoreHttp` | `alpn` | `[string]` | ALPN |
| `AnalyticsRowsFirestoreHttp` | `bodyMethods` | `[string]` | Body methods |
| `AnalyticsRowsFirestoreHttp` | `chunkSizePattern` | `string` | Chunk size |
| `AnalyticsRowsFirestoreHttp` | `credential` | `secret` | Credential |
| `AnalyticsRowsFirestoreHttp` | `credentialEncode` | `string` | Credential encode |
| `AnalyticsRowsFirestoreHttp` | `credentialHeader` | `string` | Credential header |
| `AnalyticsRowsFirestoreHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `AnalyticsRowsFirestoreHttp` | `credentialIn` | `string` | Credential placement |
| `AnalyticsRowsFirestoreHttp` | `credentialName` | `string` | Credential name |
| `AnalyticsRowsFirestoreHttp` | `credentialOptional` | `boolean` | Credential optional |
| `AnalyticsRowsFirestoreHttp` | `credentialPrefix` | `string` | Credential prefix |
| `AnalyticsRowsFirestoreHttp` | `credentialScope` | `string` | Credential scope |
| `AnalyticsRowsFirestoreHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `AnalyticsRowsFirestoreHttp` | `framingHeaders` | `[string]` | Framing headers |
| `AnalyticsRowsFirestoreHttp` | `hexDigits` | `string` | Hex digits |
| `AnalyticsRowsFirestoreHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `AnalyticsRowsFirestoreHttp` | `keepAlive` | `boolean` | Keep the connection |
| `AnalyticsRowsFirestoreHttp` | `lengthPattern` | `string` | Content length |
| `AnalyticsRowsFirestoreHttp` | `maxBody` | `number` | Largest body |
| `AnalyticsRowsFirestoreHttp` | `maxHead` | `number` | Largest head |
| `AnalyticsRowsFirestoreHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `AnalyticsRowsFirestoreHttp` | `pool` | `string` | Connection pool |
| `AnalyticsRowsFirestoreHttp` | `poolUses` | `number` | Calls per pooled socket |
| `AnalyticsRowsFirestoreHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `AnalyticsRowsFirestoreHttp` | `recvBytes` | `number` | Read size |
| `AnalyticsRowsFirestoreHttp` | `serverName` | `string` | Server name |
| `AnalyticsRowsFirestoreHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `AnalyticsRowsFirestoreHttp` | `statusLinePattern` | `string` | Status line |
| `AnalyticsRowsFirestoreHttp` | `stepOwner` | `string` |  |
| `AnalyticsRowsFirestoreHttp` | `streams` | `[string]` | Streams |
| `AnalyticsRowsFirestoreHttp` | `targetPattern` | `string` | Target |
| `AnalyticsRowsFirestoreHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `AnalyticsRowsFirestoreHttp` | `tokenPattern` | `string` | Token |
| `AnalyticsRowsFirestoreHttp` | `valuePattern` | `string` | Header value |
| `AnalyticsRowsFirestoreTokenHttp` | `alpn` | `[string]` | ALPN |
| `AnalyticsRowsFirestoreTokenHttp` | `bodyMethods` | `[string]` | Body methods |
| `AnalyticsRowsFirestoreTokenHttp` | `chunkSizePattern` | `string` | Chunk size |
| `AnalyticsRowsFirestoreTokenHttp` | `credential` | `secret` | Credential |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialEncode` | `string` | Credential encode |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialHeader` | `string` | Credential header |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialIn` | `string` | Credential placement |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialName` | `string` | Credential name |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialOptional` | `boolean` | Credential optional |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialPrefix` | `string` | Credential prefix |
| `AnalyticsRowsFirestoreTokenHttp` | `credentialScope` | `string` | Credential scope |
| `AnalyticsRowsFirestoreTokenHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `AnalyticsRowsFirestoreTokenHttp` | `framingHeaders` | `[string]` | Framing headers |
| `AnalyticsRowsFirestoreTokenHttp` | `hexDigits` | `string` | Hex digits |
| `AnalyticsRowsFirestoreTokenHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `AnalyticsRowsFirestoreTokenHttp` | `keepAlive` | `boolean` | Keep the connection |
| `AnalyticsRowsFirestoreTokenHttp` | `lengthPattern` | `string` | Content length |
| `AnalyticsRowsFirestoreTokenHttp` | `maxBody` | `number` | Largest body |
| `AnalyticsRowsFirestoreTokenHttp` | `maxHead` | `number` | Largest head |
| `AnalyticsRowsFirestoreTokenHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `AnalyticsRowsFirestoreTokenHttp` | `pool` | `string` | Connection pool |
| `AnalyticsRowsFirestoreTokenHttp` | `poolUses` | `number` | Calls per pooled socket |
| `AnalyticsRowsFirestoreTokenHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `AnalyticsRowsFirestoreTokenHttp` | `recvBytes` | `number` | Read size |
| `AnalyticsRowsFirestoreTokenHttp` | `serverName` | `string` | Server name |
| `AnalyticsRowsFirestoreTokenHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `AnalyticsRowsFirestoreTokenHttp` | `statusLinePattern` | `string` | Status line |
| `AnalyticsRowsFirestoreTokenHttp` | `stepOwner` | `string` |  |
| `AnalyticsRowsFirestoreTokenHttp` | `streams` | `[string]` | Streams |
| `AnalyticsRowsFirestoreTokenHttp` | `targetPattern` | `string` | Target |
| `AnalyticsRowsFirestoreTokenHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `AnalyticsRowsFirestoreTokenHttp` | `tokenPattern` | `string` | Token |
| `AnalyticsRowsFirestoreTokenHttp` | `valuePattern` | `string` | Header value |
| `AnalyticsRowsFirestoreTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `AnalyticsRowsFirestoreTimeout` | `stepOwner` | `string` |  |
| `AnalyticsRowsFirestoreTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `AnalyticsRowsRowStoreDriver` | `auth` | `std-firestore::FirestoreAuth` | Authentication |
| `AnalyticsRowsRowStoreDriver` | `databaseId` | `string` | Database id |
| `AnalyticsRowsRowStoreDriver` | `fromEnv` | `boolean` | Settings from the environment |
| `AnalyticsRowsRowStoreDriver` | `orderableFields` | `[string]` | Orderable fields |
| `AnalyticsRowsRowStoreDriver` | `projectId` | `string` | Project id |
| `AnalyticsRowsRowStoreDriver` | `queryCapabilities` | `std-firestore::QueryCapabilities` | Query capabilities |
| `AnalyticsRowsRowStoreDriver` | `root` | `string` | Root document |
| `AnalyticsRowsRowStoreDriver` | `scope` | `string` | Token scope |
| `AnalyticsRowsRowStoreDriver` | `serviceAccountCredential` | `secret` | Service-account credential |
| `AnalyticsRowsRowStoreDriver` | `serviceAccountTokenCredential` | `secret` | Service-account access token credential |
| `AnalyticsRowsRowStoreDriver` | `stepOwner` | `string` |  |
| `AnalyticsRowsRowStoreDriver` | `tokenUrl` | `url` | Token URL |
| `AnalyticsRowsRowStoreDriver` | `transactionAttempts` | `number` | Transaction attempts |
| `AnalyticsRowsRowStoreDriver` | `writeCapabilities` | `std-firestore::WriteCapabilities` | Write capabilities |

### `std-analytics-collector`

the collector std-analytics reports to. A beacon (`{ n, d, u, r?, w?, p? }` JSON: event name, site, path, referrer, screen width, properties) arrives at the inbound hook analytics (/api/hooks/analytics) and is stored as an AnalyticsEvent whose visitorId is the SHA-256 of the day's salt, the client IP (the first x-forwarded-for address), the user agent and the site: stable within one UTC day, never reversible, and the IP itself is never stored. One random salt per UTC day lives in an AnalyticsSalt row created on the day's first beacon. The hook answers 202 for a stored beacon, 400 for one that is not a JSON object with a non-empty name, site and path (or whose site the domains knob does not list) and 500 when the store fails. ANALYTICS_STATS answers the pageviews, unique visitors and the top pages, countries and referrer hosts of a site and time window.

```clojure
uses AnalyticsCollector from "std/behaviors/std-analytics-collector"
```

Entity: `AnalyticsRetentionLog` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AnalyticsIntake` | `BEACON_RECEIVED`, `BEACON_ACCEPTED`, `SALT_LOADED`, `SALT_ABSENT`, `SALT_DRAWN`, `SALT_CREATED`, `SALT_TAKEN`, `SALT_UNREADABLE`, `SALT_FAILED`, `SALT_READY`, `EVENT_RECORDED`, `EVENT_UNRECORDED` | `BEACON_ANSWERED`, `BEACON_ACCEPTED`, `SALT_READY`, `SALT_LOADED`, `SALT_ABSENT`, `SALT_DRAWN`, `SALT_FAILED`, `SALT_CREATED`, `SALT_TAKEN`, `SALT_UNREADABLE`, `EVENT_RECORDED`, `EVENT_UNRECORDED` |
| `AnalyticsStats` | `ANALYTICS_STATS`, `AS_RANGE`, `AS_SITE`, `AS_REFRESH`, `ANALYTICS_STATS_PENDING`, `AS_READY`, `AS_FAILED` | `ANALYTICS_STATS_RESULT`, `ANALYTICS_STATS_FAILED`, `ANALYTICS_STATS`, `AS_READ` |
| `AnalyticsRetention` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleDeleted`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |
| `AnalyticsTopPages` | `GRAPH_SCENE` | none |
| `AnalyticsReferrers` | `GRAPH_SCENE` | none |
| `AnalyticsRange` | `DATE_RANGE_SCENE`, `OPEN_DATE_RANGE` | `DATE_RANGE_PRESET`, `DATE_RANGE_CHANGED` |
| `AnalyticsRangeModel` | `DATE_RANGE_PRESET`, `RANGE_PICKED` | `DATE_RANGE_CHANGED`, `DATE_RANGE_SCENE` |
| `AnalyticsKpis` | `STATS_SCENE` | none |
| `AnalyticsDaily` | `GRAPH_SCENE` | none |
| `AnalyticsCountries` | `GRAPH_SCENE` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AnalyticsIntake` | `countryHeader` | `string` | Country header |
| `AnalyticsIntake` | `domains` | `[string]` | Accepted sites |
| `AnalyticsIntake` | `epoch` | `instant` | Epoch |
| `AnalyticsIntake` | `statusSlot` | `slot` | Status slot |
| `AnalyticsStats` | `allSitesLabel` | `string` | Every-site option |
| `AnalyticsStats` | `bodyContent` | `render-ui` | Body content tree |
| `AnalyticsStats` | `epoch` | `instant` | Epoch |
| `AnalyticsStats` | `icon` | `icon` | Icon |
| `AnalyticsStats` | `loadOnInit` | `boolean` | Load when opened |
| `AnalyticsStats` | `title` | `string` | Title |
| `AnalyticsStats` | `windowDays` | `number` | Days of history |
| `AnalyticsRetention` | `ageDays` | `number` | How old (in days) before a record is deleted? |
| `AnalyticsRetention` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsRetention` | `dateField` | `string` | Which date field measures the record's age? |
| `AnalyticsRetention` | `dryRun` | `boolean` | Run in dry-run mode (nothing deleted)? |
| `AnalyticsRetention` | `enabled` | `boolean` | Delete old records |
| `AnalyticsRetention` | `epoch` | `instant` | Epoch |
| `AnalyticsRetention` | `targetEntity` | `entity` | Target entity |
| `AnalyticsTopPages` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsTopPages` | `drillEvent` | `event` | Drill event |
| `AnalyticsTopPages` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsTopPages` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsTopPages` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsTopPages` | `subtitle` | `string` | Subtitle |
| `AnalyticsTopPages` | `title` | `string` | Title |
| `AnalyticsTopPages` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsReferrers` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsReferrers` | `drillEvent` | `event` | Drill event |
| `AnalyticsReferrers` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsReferrers` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsReferrers` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsReferrers` | `subtitle` | `string` | Subtitle |
| `AnalyticsReferrers` | `title` | `string` | Title |
| `AnalyticsReferrers` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsRange` | `buttonLabel` | `string` | Trigger button |
| `AnalyticsRange` | `event` | `event` | Change event |
| `AnalyticsRange` | `fromLabel` | `string` | Start-date label |
| `AnalyticsRange` | `presets` | `[std-date-range::DateRangePreset]` | Preset ranges |
| `AnalyticsRange` | `toLabel` | `string` | End-date label |
| `AnalyticsRangeModel` | `initialDays` | `number` | Initial preset |
| `AnalyticsKpis` | `bodyContent` | `render-ui` | Body content tree |
| `AnalyticsKpis` | `heroMetricBodyContent` | `render-ui` | Hero metric body content tree |
| `AnalyticsKpis` | `kpiTilesBodyContent` | `render-ui` | KPI tiles body content tree |
| `AnalyticsKpis` | `metricLabels` | `[string]` | Metric labels |
| `AnalyticsKpis` | `minCardWidth` | `number` | Narrowest stat card (px) |
| `AnalyticsKpis` | `sparklineRowBodyContent` | `render-ui` | Sparkline row body content tree |
| `AnalyticsKpis` | `statLook` | `string` | Stat display look |
| `AnalyticsKpis` | `statsLook` | `string` | Stats look |
| `AnalyticsKpis` | `theme` | `string` | Theme |
| `AnalyticsKpis` | `title` | `string` | Section title |
| `AnalyticsKpis` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsDaily` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsDaily` | `drillEvent` | `event` | Drill event |
| `AnalyticsDaily` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsDaily` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsDaily` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsDaily` | `subtitle` | `string` | Subtitle |
| `AnalyticsDaily` | `title` | `string` | Title |
| `AnalyticsDaily` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsCountries` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsCountries` | `drillEvent` | `event` | Drill event |
| `AnalyticsCountries` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsCountries` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsCountries` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsCountries` | `subtitle` | `string` | Subtitle |
| `AnalyticsCountries` | `title` | `string` | Title |
| `AnalyticsCountries` | `viewPattern` | `pattern` | Render pattern |

### `std-analytics-stats`

the stats board of stored first-party analytics events. ANALYTICS_STATS { domain?, from?, to?, limit? } asks for a site (empty or absent: every site) between from and to (epoch milliseconds, inclusive); an ask without from covers the last windowDays days up to now, or every event when windowDays is 0. The board (AnalyticsStats, run in the browser too) draws at once: a page header with Refresh, a filter bar (std-date-range presets of 7, 30 and 90 days plus a custom range, and a site select listing the sites of the last read), and skeletons matching the final layout while the first read is in flight; a later read keeps the drawn stats and spins Refresh. AnalyticsStatsRead reads on the server only: one ranged fetch of the window and the equally long period before it (ts range and order pushed down to the store), narrowed to the site, with each page keyed by path (and site, when every site is shown) and each referrer by host. It hands the rows to composed std atoms, never to the browser: std-stats draws the KPI tiles (pageviews, unique visitors, sites, countries), each with its change against the previous period, and std-graphs draws pageviews per day, the top pages, the top referrers and the visitors' countries. ANALYTICS_STATS_RESULT { pageviews, visitors } answers each read; a window holding more than maxRows events is refused through ANALYTICS_STATS_FAILED rather than counted partially. It only reads: whoever stores the events (std-analytics-collector, or another program sharing the store) writes them.

```clojure
uses AnalyticsStats from "std/behaviors/std-analytics-stats"
```

Entity: `AnalyticsStatsRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AnalyticsStats` | `ANALYTICS_STATS`, `AS_RANGE`, `AS_SITE`, `AS_REFRESH`, `ANALYTICS_STATS_PENDING`, `AS_READY`, `AS_FAILED` | `ANALYTICS_STATS_RESULT`, `ANALYTICS_STATS_FAILED`, `ANALYTICS_STATS`, `AS_READ` |
| `AnalyticsStatsRead` | `AS_READ`, `AS_LOADED`, `AS_UNREADABLE` | `AS_ITEMS`, `AS_READY`, `AS_FAILED` |
| `AnalyticsKpisModel` | `ITEMS_LOADED` | `STATS_SCENE` |
| `AnalyticsKpis` | `STATS_SCENE` | none |
| `AnalyticsDailyModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsDaily` | `GRAPH_SCENE` | none |
| `AnalyticsTopPagesModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsTopPages` | `GRAPH_SCENE` | none |
| `AnalyticsReferrersModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsReferrers` | `GRAPH_SCENE` | none |
| `AnalyticsCountriesModel` | `ITEMS_LOADED` | `GRAPH_SCENE` |
| `AnalyticsCountries` | `GRAPH_SCENE` | none |
| `AnalyticsRangeModel` | `DATE_RANGE_PRESET`, `RANGE_PICKED` | `DATE_RANGE_CHANGED`, `DATE_RANGE_SCENE` |
| `AnalyticsRange` | `DATE_RANGE_SCENE`, `OPEN_DATE_RANGE` | `DATE_RANGE_PRESET`, `DATE_RANGE_CHANGED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AnalyticsStats` | `allSitesLabel` | `string` | Every-site option |
| `AnalyticsStats` | `bodyContent` | `render-ui` | Body content tree |
| `AnalyticsStats` | `epoch` | `instant` | Epoch |
| `AnalyticsStats` | `icon` | `icon` | Icon |
| `AnalyticsStats` | `loadOnInit` | `boolean` | Load when opened |
| `AnalyticsStats` | `title` | `string` | Title |
| `AnalyticsStats` | `windowDays` | `number` | Days of history |
| `AnalyticsStatsRead` | `maxRows` | `number` | Events per stats read |
| `AnalyticsKpisModel` | `metrics` | `[std-stats::MetricSpec]` | Metrics |
| `AnalyticsKpisModel` | `rowEntity` | `entity` | Row entity |
| `AnalyticsKpis` | `bodyContent` | `render-ui` | Body content tree |
| `AnalyticsKpis` | `heroMetricBodyContent` | `render-ui` | Hero metric body content tree |
| `AnalyticsKpis` | `kpiTilesBodyContent` | `render-ui` | KPI tiles body content tree |
| `AnalyticsKpis` | `metricLabels` | `[string]` | Metric labels |
| `AnalyticsKpis` | `minCardWidth` | `number` | Narrowest stat card (px) |
| `AnalyticsKpis` | `sparklineRowBodyContent` | `render-ui` | Sparkline row body content tree |
| `AnalyticsKpis` | `statLook` | `string` | Stat display look |
| `AnalyticsKpis` | `statsLook` | `string` | Stats look |
| `AnalyticsKpis` | `theme` | `string` | Theme |
| `AnalyticsKpis` | `title` | `string` | Section title |
| `AnalyticsKpis` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsDailyModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsDailyModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsDailyModel` | `chartType` | `string` | Chart type |
| `AnalyticsDailyModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsDailyModel` | `epoch` | `instant` | Epoch |
| `AnalyticsDailyModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsDailyModel` | `filterValue` | `string` | Equals |
| `AnalyticsDailyModel` | `height` | `number` | Chart height |
| `AnalyticsDailyModel` | `limit` | `number` | Top N |
| `AnalyticsDailyModel` | `look` | `string` | Chart look |
| `AnalyticsDailyModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsDailyModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsDailyModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsDailyModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsDailyModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsDailyModel` | `showValues` | `boolean` | Show values |
| `AnalyticsDailyModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsDailyModel` | `sortField` | `string` | Sort by |
| `AnalyticsDailyModel` | `stack` | `string` | Stacking |
| `AnalyticsDailyModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsDailyModel` | `timeField` | `string` | Date field |
| `AnalyticsDailyModel` | `valueField` | `string` | Value field |
| `AnalyticsDaily` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsDaily` | `drillEvent` | `event` | Drill event |
| `AnalyticsDaily` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsDaily` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsDaily` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsDaily` | `subtitle` | `string` | Subtitle |
| `AnalyticsDaily` | `title` | `string` | Title |
| `AnalyticsDaily` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsTopPagesModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsTopPagesModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsTopPagesModel` | `chartType` | `string` | Chart type |
| `AnalyticsTopPagesModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsTopPagesModel` | `epoch` | `instant` | Epoch |
| `AnalyticsTopPagesModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsTopPagesModel` | `filterValue` | `string` | Equals |
| `AnalyticsTopPagesModel` | `height` | `number` | Chart height |
| `AnalyticsTopPagesModel` | `limit` | `number` | Top N |
| `AnalyticsTopPagesModel` | `look` | `string` | Chart look |
| `AnalyticsTopPagesModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsTopPagesModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsTopPagesModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsTopPagesModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsTopPagesModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsTopPagesModel` | `showValues` | `boolean` | Show values |
| `AnalyticsTopPagesModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsTopPagesModel` | `sortField` | `string` | Sort by |
| `AnalyticsTopPagesModel` | `stack` | `string` | Stacking |
| `AnalyticsTopPagesModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsTopPagesModel` | `timeField` | `string` | Date field |
| `AnalyticsTopPagesModel` | `valueField` | `string` | Value field |
| `AnalyticsTopPages` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsTopPages` | `drillEvent` | `event` | Drill event |
| `AnalyticsTopPages` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsTopPages` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsTopPages` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsTopPages` | `subtitle` | `string` | Subtitle |
| `AnalyticsTopPages` | `title` | `string` | Title |
| `AnalyticsTopPages` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsReferrersModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsReferrersModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsReferrersModel` | `chartType` | `string` | Chart type |
| `AnalyticsReferrersModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsReferrersModel` | `epoch` | `instant` | Epoch |
| `AnalyticsReferrersModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsReferrersModel` | `filterValue` | `string` | Equals |
| `AnalyticsReferrersModel` | `height` | `number` | Chart height |
| `AnalyticsReferrersModel` | `limit` | `number` | Top N |
| `AnalyticsReferrersModel` | `look` | `string` | Chart look |
| `AnalyticsReferrersModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsReferrersModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsReferrersModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsReferrersModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsReferrersModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsReferrersModel` | `showValues` | `boolean` | Show values |
| `AnalyticsReferrersModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsReferrersModel` | `sortField` | `string` | Sort by |
| `AnalyticsReferrersModel` | `stack` | `string` | Stacking |
| `AnalyticsReferrersModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsReferrersModel` | `timeField` | `string` | Date field |
| `AnalyticsReferrersModel` | `valueField` | `string` | Value field |
| `AnalyticsReferrers` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsReferrers` | `drillEvent` | `event` | Drill event |
| `AnalyticsReferrers` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsReferrers` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsReferrers` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsReferrers` | `subtitle` | `string` | Subtitle |
| `AnalyticsReferrers` | `title` | `string` | Title |
| `AnalyticsReferrers` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsCountriesModel` | `aggregation` | `string` | Aggregation |
| `AnalyticsCountriesModel` | `categoryField` | `string` | Group / categorize / bucket / split by field |
| `AnalyticsCountriesModel` | `chartType` | `string` | Chart type |
| `AnalyticsCountriesModel` | `dateEncoding` | `string` | How is the date field stored? |
| `AnalyticsCountriesModel` | `epoch` | `instant` | Epoch |
| `AnalyticsCountriesModel` | `filterField` | `string` | Only count rows where field |
| `AnalyticsCountriesModel` | `filterValue` | `string` | Equals |
| `AnalyticsCountriesModel` | `height` | `number` | Chart height |
| `AnalyticsCountriesModel` | `limit` | `number` | Top N |
| `AnalyticsCountriesModel` | `look` | `string` | Chart look |
| `AnalyticsCountriesModel` | `nullCategoryLabel` | `string` | No-category label |
| `AnalyticsCountriesModel` | `period` | `string` | Group by month / quarter / week / day / year |
| `AnalyticsCountriesModel` | `rowEntity` | `entity` | Entity of the rows |
| `AnalyticsCountriesModel` | `series` | `[std-graphs::SeriesSpec]` | Series |
| `AnalyticsCountriesModel` | `showLegend` | `boolean` | Show legend |
| `AnalyticsCountriesModel` | `showValues` | `boolean` | Show values |
| `AnalyticsCountriesModel` | `sortDir` | `string` | Sort direction |
| `AnalyticsCountriesModel` | `sortField` | `string` | Sort by |
| `AnalyticsCountriesModel` | `stack` | `string` | Stacking |
| `AnalyticsCountriesModel` | `timeAxis` | `boolean` | Time axis |
| `AnalyticsCountriesModel` | `timeField` | `string` | Date field |
| `AnalyticsCountriesModel` | `valueField` | `string` | Value field |
| `AnalyticsCountries` | `categoryLabels` | `Map<string,string>` | Category labels |
| `AnalyticsCountries` | `drillEvent` | `event` | Drill event |
| `AnalyticsCountries` | `emptyDescription` | `string` | Empty chart description |
| `AnalyticsCountries` | `emptyIcon` | `icon` | Empty chart icon |
| `AnalyticsCountries` | `emptyTitle` | `string` | Empty chart title |
| `AnalyticsCountries` | `subtitle` | `string` | Subtitle |
| `AnalyticsCountries` | `title` | `string` | Title |
| `AnalyticsCountries` | `viewPattern` | `pattern` | Render pattern |
| `AnalyticsRangeModel` | `initialDays` | `number` | Initial preset |
| `AnalyticsRange` | `buttonLabel` | `string` | Trigger button |
| `AnalyticsRange` | `event` | `event` | Change event |
| `AnalyticsRange` | `fromLabel` | `string` | Start-date label |
| `AnalyticsRange` | `presets` | `[std-date-range::DateRangePreset]` | Preset ranges |
| `AnalyticsRange` | `toLabel` | `string` | End-date label |

### `std-app-hosting-board`

a Firebase App Hosting project's backends at a glance, read through the App Hosting REST API (over std-http-client with the accessToken credential, GCLOUD_ACCESS_TOKEN, which std-gcloud-token makes from gcloud's stored Application Default Credentials before the status read and the store renews) and the gcloud CLI (std-cli, with the host's PATH and HOME passed through). AH_STATUS_LOAD { backendId, force? } answers AH_STATUS with the backend's latest rollout (by creation time): its state, id, time (updated, else created), and from the build behind it the commit's first line, short hash and url, the build log url, the Cloud Build id and region read from that url (the region knob when the url names none) and the error source; status UNKNOWN, with a not-configured warning naming the missing credential, when the token cannot be made, the API refuses, or there is no rollout, and a build that cannot be read leaves its fields empty. AH_LOGS_LOAD { backendId } answers AH_LOGS with the backend's last 60 Cloud Run log lines: time to the second, severity, the revision's last name segment and the message (the text payload, else the structured payload's message, else the structured payload as JSON; terminal colour codes removed; empty lines left out). AH_BUILD_LOGS_LOAD { cloudBuildId, region? } answers AH_BUILD_LOGS with the build's non-blank log lines (gcloud prints a failed build's log and exits non-zero). Requests that arrive during a read wait in a first-in-first-out queue; a status is cached statusTtlMs (force skips it), logs and build logs logsTtlMs.

```clojure
uses AppHostingBoard from "std/behaviors/std-app-hosting-board"
```

Entity: `AppHostingBoard` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AhGcloud` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `AhApiFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `AhApi` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `AH_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `AH_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `AhToken` | `GCLOUD_TOKEN_ENSURE`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` | `AH_TOKEN_READY`, `AH_TOKEN_MISSING`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` |
| `AhView` | `BOARD_OPEN`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `BOARD_LOADING`, `BOARD_SHOW`, `BOARD_FAILED`, `BOARD_DETAIL`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED`, `ROW_ACTION_CLICKED` | `BOARD_LOAD`, `BOARD_REFRESH`, `BOARD_ROW_OPENED`, `BOARD_ROW_ACTION`, `ROW_ACTION_CLICKED`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED` |
| `AppHostingStatus` | `AH_REFRESH_ALL`, `AH_BACKEND_OPEN`, `AH_RENDER`, `AH_DETAIL`, `AH_STATUS_LOAD`, `AH_LOGS_LOAD`, `AH_BUILD_LOGS_LOAD`, `AH_PUMP`, `AH_START`, `AH_TOKEN_READY`, `AH_TOKEN_MISSING`, `AH_ROLLOUTS`, `AH_REPLIED`, `AH_BUILD`, `AH_FAILED`, `AH_SETTLE`, `AH_RAN`, `AH_CLI_FAILED` | `AH_STATUS`, `AH_LOGS`, `AH_BUILD_LOGS`, `AH_GCLOUD`, `AH_RENDER`, `AH_DETAIL`, `AH_BOARD_LOADING`, `AH_BOARD_SHOW`, `AH_BOARD_DETAIL`, `AH_PUMP`, `AH_START`, `AH_TOKEN_ENSURE`, `AH_ROLLOUTS`, `AH_SETTLE`, `AH_BUILD`, `AH_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AhGcloud` | `binaryOutput` | `boolean` | Binary output |
| `AhGcloud` | `commands` | `[std-cli::CliCommand]` | Commands |
| `AhGcloud` | `cwd` | `string` | Working directory |
| `AhGcloud` | `env` | `Map<string,string>` | Environment |
| `AhGcloud` | `lines` | `boolean` | Line events |
| `AhGcloud` | `passEnv` | `[string]` | Host variables passed through |
| `AhGcloud` | `priority` | `string` | Scheduling priority |
| `AhGcloud` | `stdio` | `string` | Standard streams |
| `AhGcloud` | `stepOwner` | `string` |  |
| `AhApi` | `alpn` | `[string]` | ALPN |
| `AhApi` | `bodyMethods` | `[string]` | Body methods |
| `AhApi` | `chunkSizePattern` | `string` | Chunk size |
| `AhApi` | `credential` | `secret` | Credential |
| `AhApi` | `credentialEncode` | `string` | Credential encode |
| `AhApi` | `credentialHeader` | `string` | Credential header |
| `AhApi` | `credentialHeaders` | `[string]` | Credential headers |
| `AhApi` | `credentialIn` | `string` | Credential placement |
| `AhApi` | `credentialName` | `string` | Credential name |
| `AhApi` | `credentialOptional` | `boolean` | Credential optional |
| `AhApi` | `credentialPrefix` | `string` | Credential prefix |
| `AhApi` | `credentialScope` | `string` | Credential scope |
| `AhApi` | `dynamicHost` | `boolean` | Dynamic host |
| `AhApi` | `framingHeaders` | `[string]` | Framing headers |
| `AhApi` | `hexDigits` | `string` | Hex digits |
| `AhApi` | `host` | `std-http-client::HttpHostPart` | Host |
| `AhApi` | `keepAlive` | `boolean` | Keep the connection |
| `AhApi` | `lengthPattern` | `string` | Content length |
| `AhApi` | `maxBody` | `number` | Largest body |
| `AhApi` | `maxHead` | `number` | Largest head |
| `AhApi` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `AhApi` | `pool` | `string` | Connection pool |
| `AhApi` | `poolUses` | `number` | Calls per pooled socket |
| `AhApi` | `port` | `std-http-client::HttpPortPart` | Port |
| `AhApi` | `recvBytes` | `number` | Read size |
| `AhApi` | `serverName` | `string` | Server name |
| `AhApi` | `signatureHeaders` | `[string]` | Signature headers |
| `AhApi` | `statusLinePattern` | `string` | Status line |
| `AhApi` | `stepOwner` | `string` |  |
| `AhApi` | `streams` | `[string]` | Streams |
| `AhApi` | `targetPattern` | `string` | Target |
| `AhApi` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `AhApi` | `tokenPattern` | `string` | Token |
| `AhApi` | `valuePattern` | `string` | Header value |
| `AhToken` | `clientId` | `secret` | OAuth client id credential |
| `AhToken` | `clientSecret` | `secret` | OAuth client secret credential |
| `AhToken` | `refreshToken` | `secret` | Refresh token credential |
| `AhToken` | `token` | `secret` | Access token credential |
| `AhToken` | `tokenUrl` | `url` | Token endpoint |
| `AhView` | `bodyContent` | `render-ui` | Body content tree |
| `AhView` | `emptyDescription` | `string` | Empty description |
| `AhView` | `emptyTitle` | `string` | Empty title |
| `AhView` | `errorTitle` | `string` | Read error title |
| `AhView` | `icon` | `string` | Icon |
| `AhView` | `idleDescription` | `string` | Idle description |
| `AhView` | `idleTitle` | `string` | Idle title |
| `AhView` | `linkLabel` | `string` | Row link label |
| `AhView` | `loadOnInit` | `boolean` | Load when opened |
| `AhView` | `searchPlaceholder` | `string` | Search placeholder |
| `AhView` | `slot` | `slot` | Slot |
| `AhView` | `title` | `string` | Title |
| `AppHostingStatus` | `backends` | `[string]` | Backends |
| `AppHostingStatus` | `loadOnInit` | `boolean` | Load when opened |
| `AppHostingStatus` | `logLimit` | `number` | Log lines |
| `AppHostingStatus` | `logsTtlMs` | `number` | Logs cache window |
| `AppHostingStatus` | `project` | `string` | Project |
| `AppHostingStatus` | `region` | `string` | Region |
| `AppHostingStatus` | `statusTtlMs` | `number` | Status cache window |

### `std-aws-board`

one AWS region of an account at a glance, read through the aws CLI (std-cli, with the host's PATH and HOME passed through so the CLI finds its credentials). AWS_LOAD answers AWS_BOARD from the cache within cacheTtlMs; AWS_REFRESH reads afresh; a load during a read is answered by that read. A read, in order: EC2 instances (each priced and specified from the catalog knob, null when its type is not in it; daily and monthly price at 24 and hoursPerMonth hours), EBS volumes (priced at ebsPerGbMonth, one rate for every volume type), the account's own images (snapshot rate), the S3 buckets whose name contains a bucketNameContains entry (object count and size from the CLI's summary), the security groups matching securityGroupFilter, key pairs, the roles whose name contains roleNameContains, the quotas knob's service quotas (a quota that counts running instances sums the catalog vCPUs of running instances of the gvtFamilies families, usedComplete false when one of them is not in the catalog), this month's cost per service (Cost Explorer, cents, highest first) and the EC2 instance types billed over the last historyDays days (hours and cost summed per type, types below minHistoryCost left out, highest first). runningHourlyCost sums the running instances' prices; estimatedMonthlyCost adds volumes, images, buckets and the running instances for hoursPerMonth. A part the CLI cannot read is empty.

```clojure
uses AwsBoard from "std/behaviors/std-aws-board"
```

Entity: `AwsBoard` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AwsCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `AwsView` | `BOARD_OPEN`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `BOARD_LOADING`, `BOARD_SHOW`, `BOARD_FAILED`, `BOARD_DETAIL`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED`, `ROW_ACTION_CLICKED` | `BOARD_LOAD`, `BOARD_REFRESH`, `BOARD_ROW_OPENED`, `BOARD_ROW_ACTION`, `ROW_ACTION_CLICKED`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED` |
| `AwsStatus` | `AWS_LOAD`, `AWS_REFRESH`, `AWS_SHOW`, `AWS_ROW_OPENED`, `AWS_RAN`, `AWS_CLI_FAILED`, `AWS_BUCKET_NEXT`, `AWS_QUOTA_NEXT` | `AWS_BOARD`, `AWS_LOAD`, `AWS_SHOW`, `AWS_BOARD_LOADING`, `AWS_BOARD_SHOW`, `AWS_BOARD_FAILED`, `AWS_BOARD_DETAIL`, `AWS_RUN`, `AWS_BUCKET_NEXT`, `AWS_QUOTA_NEXT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AwsCli` | `binaryOutput` | `boolean` | Binary output |
| `AwsCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `AwsCli` | `cwd` | `string` | Working directory |
| `AwsCli` | `env` | `Map<string,string>` | Environment |
| `AwsCli` | `lines` | `boolean` | Line events |
| `AwsCli` | `passEnv` | `[string]` | Host variables passed through |
| `AwsCli` | `priority` | `string` | Scheduling priority |
| `AwsCli` | `stdio` | `string` | Standard streams |
| `AwsCli` | `stepOwner` | `string` |  |
| `AwsView` | `bodyContent` | `render-ui` | Body content tree |
| `AwsView` | `emptyDescription` | `string` | Empty description |
| `AwsView` | `emptyTitle` | `string` | Empty title |
| `AwsView` | `errorTitle` | `string` | Read error title |
| `AwsView` | `icon` | `string` | Icon |
| `AwsView` | `idleDescription` | `string` | Idle description |
| `AwsView` | `idleTitle` | `string` | Idle title |
| `AwsView` | `linkLabel` | `string` | Row link label |
| `AwsView` | `loadOnInit` | `boolean` | Load when opened |
| `AwsView` | `searchPlaceholder` | `string` | Search placeholder |
| `AwsView` | `slot` | `slot` | Slot |
| `AwsView` | `title` | `string` | Title |
| `AwsStatus` | `bucketNameContains` | `[string]` | Buckets shown |
| `AwsStatus` | `cacheTtlMs` | `number` | Cache window |
| `AwsStatus` | `catalog` | `Map<string,AwsSpec>` | Instance catalog |
| `AwsStatus` | `ebsPerGbMonth` | `number` |  |
| `AwsStatus` | `gvtFamilies` | `[string]` |  |
| `AwsStatus` | `historyDays` | `number` |  |
| `AwsStatus` | `hoursPerMonth` | `number` |  |
| `AwsStatus` | `loadOnInit` | `boolean` | Load when opened |
| `AwsStatus` | `minHistoryCost` | `number` |  |
| `AwsStatus` | `quotaWarnPercent` | `number` | Quota warning |
| `AwsStatus` | `quotas` | `[AwsQuotaRef]` | Service quotas |
| `AwsStatus` | `region` | `string` | Region |
| `AwsStatus` | `roleNameContains` | `string` |  |
| `AwsStatus` | `s3PerGbMonth` | `number` |  |
| `AwsStatus` | `securityGroupFilter` | `string` |  |
| `AwsStatus` | `snapshotPerGbMonth` | `number` |  |

### `std-boot-env-check`

what keeps a deployment's declared environment from working in production, one line per problem. ENV_CHECK { requestId?, env, production, mock, missingCredentials?, catalogError? } answers ENV_CHECKED { requestId, problems, ok }. Auth problems first (unknown provider alone; firebase needs a project or service account path; demo- project; oidc needs issuer and audience), then unless mocked each missing integration credential and an unreadable catalog. The host computes missingCredentials from the credential catalog.

```clojure
uses BootEnvCheck from "std/behaviors/std-boot-env-check"
```

Entity: `EnvCheck` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BootEnvCheck` | `ENV_CHECK` | `ENV_CHECKED` |

### `std-bucket-usage`

how much each object-storage bucket holds, per key prefix, read through std-storage. The buckets knob names the buckets to read; at INIT, then every intervalMs (0 reads only on ask) and whenever BUCKET_USAGE_READ is asked, it lists every bucket in turn, all pages of its keys (a truncated page asks the next with the continuation token), and sums objects and bytes per prefix, a prefix being the first depth '/'-separated segments of a key followed by '/' (depth 2 groups logs/remote/2026/x.gz as logs/remote/; a key with fewer folders than depth takes the folders it has, and a key at the root has the empty prefix), and per bucket. The bucket of each list is passed in the STORAGE_DO_LIST payload, so one StorageClient and one store host serve every bucket (the store addresses the bucket in the path); a bucket whose list fails (the store refuses it or cannot be reached) keeps its error text, with no figures, and the next bucket is still read. A read asked while one runs is ignored, as is a read with no buckets. When every bucket is read the result is kept in the entity and BUCKET_USAGE_SHOWN { readAt, buckets } is emitted, each bucket { bucket, objects, bytes, prefixes: [{ prefix, objects, bytes }], error }; BUCKET_USAGE_READING is emitted when a read begins. The interval is checked once a minute, so a read starts within a minute of the period passing. The store's host, region, access key id and public url are the STORAGE_S3_HOST, STORAGE_S3_REGION, STORAGE_ACCESS_KEY_ID and STORAGE_PUBLIC_URL environment variables and its secret the STORAGE_SECRET_ACCESS_KEY credential, as std-storage reads them; a composer that names its own overrides the StorageGate, StorageSigner and StorageHttp configs and the app's env and net grants. The client view draws one card per bucket: its name, object count, total size, a dense table of its prefixes largest first, an error alert, and a Refresh button. Subject-agnostic: it knows nothing of what the buckets hold.

```clojure
uses BucketUsage from "std/behaviors/std-bucket-usage"
```

Entity: `BucketUsageRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BucketUsage` | `BUCKET_USAGE_READ`, `BU_START`, `BU_BUCKET`, `BU_PAGE`, `BU_LISTED`, `BU_STORE_FAILED` | `BU_START`, `BU_BUCKET`, `BU_PAGE`, `BUCKET_USAGE_READING`, `BUCKET_USAGE_SHOWN`, `STORAGE_LIST` |
| `BucketUsageView` | `REFRESH_CLICKED`, `VIEW_LOADING`, `VIEW_SHOW` | `BUCKET_USAGE_READ`, `BUCKET_PREFIX_OPENED`, `REFRESH_CLICKED` |
| `StorageClient` | `STORAGE_UPLOAD`, `STORAGE_UPLOAD_MANY`, `STORAGE_DOWNLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_GET_SIGNED_URL`, `STORAGE_DO_UPLOAD`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL` | `STORAGE_UPLOADED_MANY`, `STORAGE_FAILED`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_UPLOAD`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL`, `STORAGE_REQUEST` |
| `StorageGate` | `STORAGE_ENV_HOST`, `STORAGE_ENV_HOST_UNREAD`, `STORAGE_ENV_REGION`, `STORAGE_ENV_REGION_UNREAD`, `STORAGE_ENV_KEY_ID`, `STORAGE_ENV_KEY_ID_UNREAD`, `STORAGE_ENV_PUBLIC`, `STORAGE_ENV_PUBLIC_UNREAD`, `STORAGE_REQUEST` | `STORAGE_FAILED`, `STORAGE_READY` |
| `StorageCall` | `STORAGE_CALL_READY`, `STORAGE_ATTEMPT`, `STORAGE_GAVE_UP`, `STORAGE_PUT_REPLIED`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_DOWNLOAD_REPLIED`, `STORAGE_LIST_REPLIED`, `STORAGE_DELETE_REPLIED`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_HTTP_FAILED`, `STORAGE_SIGN_FAILED`, `STORAGE_CLEAR`, `STORAGE_SIGN`, `STORAGE_SIGNED`, `STORAGE_SIGV4_FAILED` | `STORAGE_UPLOADED`, `STORAGE_DOWNLOADED`, `STORAGE_LISTED`, `STORAGE_DELETED`, `STORAGE_SIGNED_URL`, `STORAGE_FAILED`, `STORAGE_BATCH_DONE`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_SIGN_FAILED`, `STORAGE_SIGN`, `STORAGE_SIGV4`, `STORAGE_HTTP_SEND`, `STORAGE_RETRY_START`, `STORAGE_RETRY_FAILED`, `STORAGE_RETRY_END`, `STORAGE_CLEAR` |
| `StorageSigner` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |
| `StorageKeyed` | `STORAGE_NET_SEND`, `STORAGE_NET_CANCEL`, `KEY_REFUSED` | `STORAGE_NET_KEY_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `StorageHttp` | `HC_CLOSED`, `STORAGE_NET_ROW_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `STORAGE_NET_ROW_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `STORAGE_NET_REPLIED`, `HTTP_STREAM_EVENT`, `STORAGE_NET_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `StorageTimeout` | `STORAGE_CLOCK_START`, `STORAGE_CLOCK_SUCCEEDED`, `STORAGE_CLOCK_FAILED`, `STORAGE_CLOCK_CANCEL`, `STORAGE_CLOCK_TIMER_DUE` | `STORAGE_CLOCK_STARTED`, `STORAGE_CLOCK_COMPLETED`, `STORAGE_CLOCK_ASK_FAILED`, `STORAGE_CLOCK_TIMED_OUT`, `STORAGE_CLOCK_TIMER_DUE` |
| `StorageRetry` | `STORAGE_RUN_START`, `STORAGE_RUN_SUCCEEDED`, `STORAGE_RUN_FAILED`, `STORAGE_RUN_CANCEL`, `STORAGE_RUN_TIMER_DUE` | `STORAGE_RUN_ATTEMPT`, `STORAGE_RUN_SCHEDULED`, `STORAGE_RUN_COMPLETED`, `STORAGE_RUN_GAVE_UP`, `STORAGE_RUN_TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BucketUsage` | `buckets` | `[string]` | Buckets |
| `BucketUsage` | `depth` | `number` | Prefix depth |
| `BucketUsage` | `intervalMs` | `number` | Re-read period |
| `BucketUsage` | `stepOwner` | `string` |  |
| `BucketUsageView` | `bodyContent` | `node` | Body content tree |
| `BucketUsageView` | `prefixOpenEvent` | `event` | On prefix click |
| `BucketUsageView` | `title` | `string` | Title |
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

### `std-ci-run-logs`

the log of one GitHub Actions run, read through the gh CLI (std-cli, command gh, with the host's PATH and HOME passed through so gh finds its login). CI_LOGS_LOAD { owner, repo, runId } lists the run's jobs; for each job whose conclusion is failure, in order, it reads the job's log and answers its lines, each trimmed, with the leading timestamp removed and blank lines left out: a line that starts with GitHub's ##[error] or ##[warning] workflow marker is level error or warning with the marker removed, every other line is level info. A job whose log cannot be read is left out. When no job failed, or the job list cannot be read or is not JSON, it answers the lines of the run summary (gh run view; its stderr when stdout is empty), all info. CI_LOGS answers { repo, runId, lines }; CI_LOGS_FAILED answers a read asked for while another is in flight (ci_logs_busy).

```clojure
uses CiRunLogs from "std/behaviors/std-ci-run-logs"
```

Entity: `CiRunLogsRead` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CiLogsGh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `CiRunLogs` | `CI_LOGS_LOAD`, `CI_LOGS_RAN`, `CI_LOGS_NEXT`, `CI_LOGS_GH_FAILED` | `CI_LOGS`, `CI_LOGS_FAILED`, `CI_LOGS_GH`, `CI_LOGS_LOAD`, `CI_LOGS_READING`, `CI_LOGS_SHOWN`, `CI_LOGS_VIEW_FAILED`, `CI_LOGS_NEXT` |
| `CiRunLogsView` | `CI_LOGS_READING`, `CI_LOGS_SHOWN`, `CI_LOGS_VIEW_FAILED` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CiLogsGh` | `binaryOutput` | `boolean` | Binary output |
| `CiLogsGh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `CiLogsGh` | `cwd` | `string` | Working directory |
| `CiLogsGh` | `env` | `Map<string,string>` | Environment |
| `CiLogsGh` | `lines` | `boolean` | Line events |
| `CiLogsGh` | `passEnv` | `[string]` | Host variables passed through |
| `CiLogsGh` | `priority` | `string` | Scheduling priority |
| `CiLogsGh` | `stdio` | `string` | Standard streams |
| `CiLogsGh` | `stepOwner` | `string` |  |
| `CiRunLogs` | `loadOnInit` | `boolean` | Load from the page route |
| `CiRunLogsView` | `statusSlot` | `slot` | Status slot |

### `std-ci-status`

the latest GitHub Actions state of the repositories the repos knob lists, as one status board (std-status-board). All repositories are read in ONE GraphQL request built from the list with one alias per repository, each asking for the default branch's head commit and its checkSuiteDepth GitHub Actions check suites (the appId knob). A repository's status is the worst of the head commit's suites that have a workflow run: a failure, timed_out, startup_failure or action_required conclusion is Failing (danger); else any suite not completed is Running (info); else a cancelled one is Cancelled (warning); else Passing (success); a repository with no such suite is No runs (neutral), and one GitHub did not answer (no access, renamed) is Unavailable (neutral). Rows are grouped Failing, Running, Passing, Other, with tiles for the three counts and the total. CI_STATUS_LOAD answers within the cacheTtlMs window from the cached board without asking GitHub, otherwise reads afresh; CI_STATUS_REFRESH always reads afresh; a load or refresh asked for while a read is in flight is answered by that read. A request that meets a gateway error (502, 503, 504) or no answer is retried by std-retry (maxAttempts, from baseDelayMs doubling); a read that still fails answers the last board again with the error (stale), or BOARD_FAILED when there was none. Opening a row asks GitHub for the jobs of its worst run (newest attempt) and shows them; when a job failed, the failing log is read through std-ci-run-logs (CI_LOGS_LOAD answers CI_LOGS) and shown with its error lines. Detail requests are served one after another, never dropped. fetchedAt is the ISO time of the read the board came from.

```clojure
uses CiStatus from "std/behaviors/std-ci-status"
```

Entity: `CiStatusBoard` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CiGithub` | `GITHUB_CREATE_PR`, `GITHUB_CREATE_PR_REPLIED`, `GITHUB_CREATE_PR_UNREACHABLE`, `GITHUB_GET_PR_COMMENTS`, `GITHUB_GET_PR_COMMENTS_REPLIED`, `GITHUB_GET_PR_COMMENTS_UNREACHABLE`, `GITHUB_LIST_ISSUES`, `GITHUB_LIST_ISSUES_REPLIED`, `GITHUB_LIST_ISSUES_UNREACHABLE`, `GITHUB_GET_ISSUE`, `GITHUB_GET_ISSUE_REPLIED`, `GITHUB_GET_ISSUE_UNREACHABLE`, `GITHUB_GET_ISSUE_COMMENTS_REPLIED`, `GITHUB_GET_ISSUE_COMMENTS_UNREACHABLE`, `GITHUB_GET_FILE`, `GITHUB_GET_FILE_REPLIED`, `GITHUB_GET_FILE_UNREACHABLE`, `GITHUB_LIST_COMMITS`, `GITHUB_LIST_COMMITS_REPLIED`, `GITHUB_LIST_COMMITS_UNREACHABLE`, `GITHUB_CREATE_ISSUE`, `GITHUB_CREATE_ISSUE_REPLIED`, `GITHUB_CREATE_ISSUE_UNREACHABLE`, `GITHUB_GRAPHQL`, `GITHUB_GRAPHQL_REPLIED`, `GITHUB_GRAPHQL_UNREACHABLE`, `GITHUB_LIST_RUNNERS`, `GITHUB_LIST_RUNNERS_REPLIED`, `GITHUB_LIST_RUNNERS_UNREACHABLE`, `GITHUB_LIST_RUNS`, `GITHUB_LIST_RUNS_REPLIED`, `GITHUB_LIST_RUNS_UNREACHABLE`, `GITHUB_LIST_RUN_JOBS`, `GITHUB_LIST_RUN_JOBS_REPLIED`, `GITHUB_LIST_RUN_JOBS_UNREACHABLE`, `GITHUB_BILLING_USAGE`, `GITHUB_BILLING_USAGE_REPLIED`, `GITHUB_BILLING_USAGE_UNREACHABLE` | `GITHUB_HTTP_SEND`, `GITHUB_BILLING_USAGE_ANSWERED`, `GITHUB_BILLING_USAGE_FAILED`, `GITHUB_GRAPHQL_ANSWERED`, `GITHUB_GRAPHQL_FAILED`, `GITHUB_RUNNERS`, `GITHUB_LIST_RUNNERS_FAILED`, `GITHUB_RUNS`, `GITHUB_LIST_RUNS_FAILED`, `GITHUB_RUN_JOBS`, `GITHUB_LIST_RUN_JOBS_FAILED`, `GITHUB_PR_CREATED`, `GITHUB_CREATE_PR_FAILED`, `GITHUB_PR_COMMENTS`, `GITHUB_GET_PR_COMMENTS_FAILED`, `GITHUB_ISSUES`, `GITHUB_LIST_ISSUES_FAILED`, `GITHUB_ISSUE`, `GITHUB_GET_ISSUE_FAILED`, `GITHUB_FILE`, `GITHUB_GET_FILE_FAILED`, `GITHUB_COMMITS`, `GITHUB_LIST_COMMITS_FAILED`, `GITHUB_ISSUE_CREATED`, `GITHUB_CREATE_ISSUE_FAILED` |
| `CiGhHttp` | `HC_CLOSED`, `CI_GH_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `CI_GH_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `CI_GH_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CiGhTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `CiRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `CiBoard` | `BOARD_OPEN`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `BOARD_LOADING`, `BOARD_SHOW`, `BOARD_FAILED`, `BOARD_DETAIL`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED`, `ROW_ACTION_CLICKED` | `BOARD_LOAD`, `BOARD_REFRESH`, `BOARD_ROW_OPENED`, `BOARD_ROW_ACTION`, `ROW_ACTION_CLICKED`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED` |
| `CiRunLogs` | `CI_LOGS_LOAD`, `CI_LOGS_RAN`, `CI_LOGS_NEXT`, `CI_LOGS_GH_FAILED` | `CI_LOGS`, `CI_LOGS_FAILED`, `CI_LOGS_GH`, `CI_LOGS_LOAD`, `CI_LOGS_READING`, `CI_LOGS_SHOWN`, `CI_LOGS_VIEW_FAILED`, `CI_LOGS_NEXT` |
| `CiLogsGh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `CiStatus` | `CI_STATUS_LOAD`, `CI_STATUS_REFRESH`, `CI_ANSWER`, `CI_ATTEMPT`, `CI_GQL_ANSWERED`, `CI_GQL_FAILED`, `CI_GAVE_UP`, `CI_READ_FAILED` | `CI_STATUS`, `CI_GQL`, `CI_RETRY_START`, `CI_RETRY_SUCCEEDED`, `CI_RETRY_FAILED`, `CI_RETRY_CANCEL`, `CI_BOARD_LOADING`, `CI_BOARD_SHOW`, `CI_BOARD_FAILED`, `CI_DETAIL_ROWS`, `CI_ANSWER`, `CI_READ_FAILED` |
| `CiDetail` | `CI_DETAIL_ROWS`, `CI_DETAIL_OPEN`, `CI_DETAIL_NEXT`, `CI_JOBS_READ`, `CI_JOBS_FAILED`, `CI_LOGS`, `CI_LOGS_FAILED` | `CI_JOBS`, `CI_BOARD_DETAIL`, `CI_LOGS_LOAD`, `CI_DETAIL_NEXT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CiGithub` | `apiVersion` | `string` | API version |
| `CiGithub` | `owner` | `string` | Default repository owner |
| `CiGithub` | `repo` | `string` | Default repository name |
| `CiGithub` | `statusText` | `Map<string,string>` | Status texts |
| `CiGhHttp` | `alpn` | `[string]` | ALPN |
| `CiGhHttp` | `bodyMethods` | `[string]` | Body methods |
| `CiGhHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CiGhHttp` | `credential` | `secret` | Credential |
| `CiGhHttp` | `credentialEncode` | `string` | Credential encode |
| `CiGhHttp` | `credentialHeader` | `string` | Credential header |
| `CiGhHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CiGhHttp` | `credentialIn` | `string` | Credential placement |
| `CiGhHttp` | `credentialName` | `string` | Credential name |
| `CiGhHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CiGhHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CiGhHttp` | `credentialScope` | `string` | Credential scope |
| `CiGhHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CiGhHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CiGhHttp` | `hexDigits` | `string` | Hex digits |
| `CiGhHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CiGhHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CiGhHttp` | `lengthPattern` | `string` | Content length |
| `CiGhHttp` | `maxBody` | `number` | Largest body |
| `CiGhHttp` | `maxHead` | `number` | Largest head |
| `CiGhHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CiGhHttp` | `pool` | `string` | Connection pool |
| `CiGhHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CiGhHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CiGhHttp` | `recvBytes` | `number` | Read size |
| `CiGhHttp` | `serverName` | `string` | Server name |
| `CiGhHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CiGhHttp` | `statusLinePattern` | `string` | Status line |
| `CiGhHttp` | `stepOwner` | `string` |  |
| `CiGhHttp` | `streams` | `[string]` | Streams |
| `CiGhHttp` | `targetPattern` | `string` | Target |
| `CiGhHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CiGhHttp` | `tokenPattern` | `string` | Token |
| `CiGhHttp` | `valuePattern` | `string` | Header value |
| `CiGhTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `CiGhTimeout` | `stepOwner` | `string` |  |
| `CiGhTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `CiRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `CiRetry` | `maxAttempts` | `number` | Maximum attempts |
| `CiRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `CiRetry` | `multiplier` | `number` | Backoff multiplier |
| `CiRetry` | `stepOwner` | `string` |  |
| `CiBoard` | `bodyContent` | `render-ui` | Body content tree |
| `CiBoard` | `emptyDescription` | `string` | Empty description |
| `CiBoard` | `emptyTitle` | `string` | Empty title |
| `CiBoard` | `errorTitle` | `string` | Read error title |
| `CiBoard` | `icon` | `string` | Icon |
| `CiBoard` | `idleDescription` | `string` | Idle description |
| `CiBoard` | `idleTitle` | `string` | Idle title |
| `CiBoard` | `linkLabel` | `string` | Row link label |
| `CiBoard` | `loadOnInit` | `boolean` | Load when opened |
| `CiBoard` | `searchPlaceholder` | `string` | Search placeholder |
| `CiBoard` | `slot` | `slot` | Slot |
| `CiBoard` | `title` | `string` | Title |
| `CiRunLogs` | `loadOnInit` | `boolean` | Load from the page route |
| `CiLogsGh` | `binaryOutput` | `boolean` | Binary output |
| `CiLogsGh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `CiLogsGh` | `cwd` | `string` | Working directory |
| `CiLogsGh` | `env` | `Map<string,string>` | Environment |
| `CiLogsGh` | `lines` | `boolean` | Line events |
| `CiLogsGh` | `passEnv` | `[string]` | Host variables passed through |
| `CiLogsGh` | `priority` | `string` | Scheduling priority |
| `CiLogsGh` | `stdio` | `string` | Standard streams |
| `CiLogsGh` | `stepOwner` | `string` |  |
| `CiStatus` | `appId` | `number` | Checks app id |
| `CiStatus` | `cacheTtlMs` | `number` | Cache window |
| `CiStatus` | `checkSuiteDepth` | `number` | Check suites per repository |
| `CiStatus` | `repos` | `[CiRepoRef]` | Repositories |

### `std-cli`

runs one command-line program as a child process through os/spawn, os/read and os/wait. CLI_RUN carries the arguments and a stage name the caller uses to tell its runs apart; the atom pipes stdout and stderr, reads both to the end, waits for the exit and answers CLI_DONE with the stage, the exit code (-1 when a signal ended it), the signal and both streams as text. What a non-zero exit means is the caller's to decide. CLI_FAILED answers a run that could not be made: the child did not start (cli_spawn_failed), a read, close or wait failed (cli_host_failed), or another run is in flight (cli_busy); a cancel with nothing running answers cli_idle. CLI_CANCEL sends TERM to the running child; a cancel that arrives before the child has started is applied as soon as it starts. The command knob names the executable, matched exactly against the exec grant the composing program declares; the child runs with exactly the environment the run's env or else the env knob names, with the passEnv knob's host variables added (read with os/getenv; the explicit env wins on a clash), in the cwd knob's directory (the host's working directory when it is empty). The priority knob sets the child's CPU scheduling priority (normal, or low to run it below the program). A run may feed the child stdin bytes, which are written whole and closed before the output is read. With the binaryOutput knob on, stdout is answered as bytes only. With the stdio knob set to inherit the child runs on this process's terminal instead: nothing is piped or read, the atom waits for the exit and CLI_DONE carries the exit code with empty streams. When a run ends (answered or failed) every field of its row returns to its default, so a row std-cli-keyed made for one key is dropped once its run is over (EXEC-STEP-1b).

```clojure
uses Cli from "std/behaviors/std-cli"
```

Entity: `CliCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CliRunner` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CliRunner` | `binaryOutput` | `boolean` | Binary output |
| `CliRunner` | `commands` | `[CliCommand]` | Commands |
| `CliRunner` | `cwd` | `string` | Working directory |
| `CliRunner` | `env` | `Map<string,string>` | Environment |
| `CliRunner` | `lines` | `boolean` | Line events |
| `CliRunner` | `passEnv` | `[string]` | Host variables passed through |
| `CliRunner` | `priority` | `string` | Scheduling priority |
| `CliRunner` | `stdio` | `string` | Standard streams |
| `CliRunner` | `stepOwner` | `string` |  |

### `std-cli-keyed`

concurrent command-line runs by key (spec/ops/cli-keyed.lolo), the std-cli counterpart of std-http-keyed: one std-cli trait (KeyedCli) whose rows are addressed by the run's stage. A caller routes its CLI_RUN { stage, argv, env?, stdin? } and CLI_CANCEL { stage } to CliKeyed, which re-emits them and KeyedCli hears each with `per @payload.stage`; the kernel gives each stage its own row of the runner, so its own child process, descriptors and output (EXEC-STEP-1a), created on first use, and each run's os/* completions return to the row that asked. Runs on different stages proceed at once, each its own child (EXEC-CONC-6); a second CLI_RUN on a stage whose run is in flight answers CLI_FAILED code cli_busy from that row. The answers are std-cli's, unchanged and carrying the stage: CLI_DONE { stage, exitCode, signal, stdout, stdoutBytes, stderr } and CLI_FAILED { stage, error, code }. A stage that is not a non-empty string is refused by the `per` clause as DELIVERY_REJECTED (reason key-invalid) from CliKeyed, which hears it and answers CLI_FAILED { stage: "", code: cli_refused } for a run (a refused cancel has no answer). std-cli returns a row to its defaults when its run ends, so the row is dropped (EXEC-STEP-1b). No slot count or queue: how many stages run at once is the caller's. The command, passEnv, env, cwd, priority, stdio and binaryOutput knobs are set once on KeyedCli and the composing program's exec grant names the command; a call site that restates KeyedCli's listens restates every `per` clause with it.

```clojure
uses CliKeyed from "std/behaviors/std-cli-keyed"
```

Entity: `KeyedRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CliKeyed` | `CLI_RUN`, `CLI_CANCEL`, `KEY_REFUSED` | `CLI_FAILED`, `DELIVERY_REJECTED`, `KEYED_RUN`, `KEYED_CANCEL` |
| `KeyedCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `KeyedCli` | `binaryOutput` | `boolean` | Binary output |
| `KeyedCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `KeyedCli` | `cwd` | `string` | Working directory |
| `KeyedCli` | `env` | `Map<string,string>` | Environment |
| `KeyedCli` | `lines` | `boolean` | Line events |
| `KeyedCli` | `passEnv` | `[string]` | Host variables passed through |
| `KeyedCli` | `priority` | `string` | Scheduling priority |
| `KeyedCli` | `stdio` | `string` | Standard streams |
| `KeyedCli` | `stepOwner` | `string` |  |

### `std-cloud-run-board`

a Google Cloud project's Cloud Run services and this month's cost, read through the gcloud and bq CLIs (std-cli, with the host's PATH and HOME passed through so they find their login) and Cloud Monitoring. CLOUD_RUN_LOAD answers CLOUD_RUN_BOARD from the cache within cacheTtlMs; CLOUD_RUN_REFRESH reads afresh; a load during a read is answered by that read. A read, in order: sums each service's billable instance seconds and request count for the UTC month to date from Cloud Monitoring (Monitoring is read over std-http-client with the accessToken credential held by the host, GCLOUD_ACCESS_TOKEN, which std-gcloud-token makes from gcloud's stored Application Default Credentials before the first read and the store renews; usage unavailable, with a not-configured warning naming the missing credential, when the token cannot be made, or when Monitoring is unreachable; a refused metric reads as none); when resourceLevelExport is on, reads each Cloud Run service's gross and net (credits included) cost from the billingExportTable billing export; lists the project's Cloud Run services with each one's template from the same list read (cpu, memory, min and max instances, concurrency, GPU; an unset value is Cloud Run's documented default from the default knobs; a service whose template does not parse has hasResourceData false and zero resources and price); lists the enabled Google Cloud APIs the trackedServices knob names, then replaces them with the month's cost per service from the billing export when it answers rows (each rounded to cents, sorted by cost, highest first, then by name). Per service: hourlyIfUp is one instance's list price for an hour at the rate knobs, activeInstanceHours the billed hours, avgInstances those over the hours elapsed, projectedMonthlyUsd the net cost scaled to hoursPerMonth. actualBilledUsd is the Cloud Run row of the rollup.

```clojure
uses CloudRunBoard from "std/behaviors/std-cloud-run-board"
```

Entity: `CloudRunBoard` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CrGcloud` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `CrBq` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `CrMonitoringFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CrMonitoring` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `CR_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `CR_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CrToken` | `GCLOUD_TOKEN_ENSURE`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` | `CR_TOKEN_READY`, `CR_TOKEN_MISSING`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` |
| `CloudRunView` | `BOARD_OPEN`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `BOARD_LOADING`, `BOARD_SHOW`, `BOARD_FAILED`, `BOARD_DETAIL`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED`, `ROW_ACTION_CLICKED` | `BOARD_LOAD`, `BOARD_REFRESH`, `BOARD_ROW_OPENED`, `BOARD_ROW_ACTION`, `ROW_ACTION_CLICKED`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED` |
| `CloudRunStatus` | `CR_SHOW`, `CR_ROW_OPENED`, `CLOUD_RUN_LOAD`, `CLOUD_RUN_REFRESH`, `CR_TOKEN_READY`, `CR_TOKEN_MISSING`, `CR_MONITOR`, `CR_REPLIED`, `CR_FAILED`, `CR_COST`, `CR_RAN`, `CR_ROLLUP`, `CR_ANSWER`, `CR_CLI_FAILED` | `CLOUD_RUN_BOARD`, `CR_BOARD_LOADING`, `CR_BOARD_SHOW`, `CR_BOARD_DETAIL`, `CR_SHOW`, `CR_GCLOUD`, `CR_BQ`, `CR_TOKEN_ENSURE`, `CR_MONITOR`, `CR_COST`, `CR_ROLLUP`, `CR_ANSWER`, `CR_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CrGcloud` | `binaryOutput` | `boolean` | Binary output |
| `CrGcloud` | `commands` | `[std-cli::CliCommand]` | Commands |
| `CrGcloud` | `cwd` | `string` | Working directory |
| `CrGcloud` | `env` | `Map<string,string>` | Environment |
| `CrGcloud` | `lines` | `boolean` | Line events |
| `CrGcloud` | `passEnv` | `[string]` | Host variables passed through |
| `CrGcloud` | `priority` | `string` | Scheduling priority |
| `CrGcloud` | `stdio` | `string` | Standard streams |
| `CrGcloud` | `stepOwner` | `string` |  |
| `CrBq` | `binaryOutput` | `boolean` | Binary output |
| `CrBq` | `commands` | `[std-cli::CliCommand]` | Commands |
| `CrBq` | `cwd` | `string` | Working directory |
| `CrBq` | `env` | `Map<string,string>` | Environment |
| `CrBq` | `lines` | `boolean` | Line events |
| `CrBq` | `passEnv` | `[string]` | Host variables passed through |
| `CrBq` | `priority` | `string` | Scheduling priority |
| `CrBq` | `stdio` | `string` | Standard streams |
| `CrBq` | `stepOwner` | `string` |  |
| `CrMonitoring` | `alpn` | `[string]` | ALPN |
| `CrMonitoring` | `bodyMethods` | `[string]` | Body methods |
| `CrMonitoring` | `chunkSizePattern` | `string` | Chunk size |
| `CrMonitoring` | `credential` | `secret` | Credential |
| `CrMonitoring` | `credentialEncode` | `string` | Credential encode |
| `CrMonitoring` | `credentialHeader` | `string` | Credential header |
| `CrMonitoring` | `credentialHeaders` | `[string]` | Credential headers |
| `CrMonitoring` | `credentialIn` | `string` | Credential placement |
| `CrMonitoring` | `credentialName` | `string` | Credential name |
| `CrMonitoring` | `credentialOptional` | `boolean` | Credential optional |
| `CrMonitoring` | `credentialPrefix` | `string` | Credential prefix |
| `CrMonitoring` | `credentialScope` | `string` | Credential scope |
| `CrMonitoring` | `dynamicHost` | `boolean` | Dynamic host |
| `CrMonitoring` | `framingHeaders` | `[string]` | Framing headers |
| `CrMonitoring` | `hexDigits` | `string` | Hex digits |
| `CrMonitoring` | `host` | `std-http-client::HttpHostPart` | Host |
| `CrMonitoring` | `keepAlive` | `boolean` | Keep the connection |
| `CrMonitoring` | `lengthPattern` | `string` | Content length |
| `CrMonitoring` | `maxBody` | `number` | Largest body |
| `CrMonitoring` | `maxHead` | `number` | Largest head |
| `CrMonitoring` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CrMonitoring` | `pool` | `string` | Connection pool |
| `CrMonitoring` | `poolUses` | `number` | Calls per pooled socket |
| `CrMonitoring` | `port` | `std-http-client::HttpPortPart` | Port |
| `CrMonitoring` | `recvBytes` | `number` | Read size |
| `CrMonitoring` | `serverName` | `string` | Server name |
| `CrMonitoring` | `signatureHeaders` | `[string]` | Signature headers |
| `CrMonitoring` | `statusLinePattern` | `string` | Status line |
| `CrMonitoring` | `stepOwner` | `string` |  |
| `CrMonitoring` | `streams` | `[string]` | Streams |
| `CrMonitoring` | `targetPattern` | `string` | Target |
| `CrMonitoring` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CrMonitoring` | `tokenPattern` | `string` | Token |
| `CrMonitoring` | `valuePattern` | `string` | Header value |
| `CrToken` | `clientId` | `secret` | OAuth client id credential |
| `CrToken` | `clientSecret` | `secret` | OAuth client secret credential |
| `CrToken` | `refreshToken` | `secret` | Refresh token credential |
| `CrToken` | `token` | `secret` | Access token credential |
| `CrToken` | `tokenUrl` | `url` | Token endpoint |
| `CloudRunView` | `bodyContent` | `render-ui` | Body content tree |
| `CloudRunView` | `emptyDescription` | `string` | Empty description |
| `CloudRunView` | `emptyTitle` | `string` | Empty title |
| `CloudRunView` | `errorTitle` | `string` | Read error title |
| `CloudRunView` | `icon` | `string` | Icon |
| `CloudRunView` | `idleDescription` | `string` | Idle description |
| `CloudRunView` | `idleTitle` | `string` | Idle title |
| `CloudRunView` | `linkLabel` | `string` | Row link label |
| `CloudRunView` | `loadOnInit` | `boolean` | Load when opened |
| `CloudRunView` | `searchPlaceholder` | `string` | Search placeholder |
| `CloudRunView` | `slot` | `slot` | Slot |
| `CloudRunView` | `title` | `string` | Title |
| `CloudRunStatus` | `billingExportTable` | `string` | Billing export table |
| `CloudRunStatus` | `cacheTtlMs` | `number` | Cache window |
| `CloudRunStatus` | `cpuRatePerSecond` | `number` | vCPU price per second |
| `CloudRunStatus` | `defaultConcurrency` | `number` |  |
| `CloudRunStatus` | `defaultCpu` | `number` |  |
| `CloudRunStatus` | `defaultMaxInstances` | `number` |  |
| `CloudRunStatus` | `defaultMemoryGb` | `number` |  |
| `CloudRunStatus` | `defaultMinInstances` | `number` |  |
| `CloudRunStatus` | `gpuRatesPerSecond` | `Map<string,CrGpuRate>` | GPU prices per second |
| `CloudRunStatus` | `hoursPerMonth` | `number` | Hours per month |
| `CloudRunStatus` | `memoryRatePerSecond` | `number` | Memory price per second |
| `CloudRunStatus` | `project` | `string` | Project |
| `CloudRunStatus` | `resourceLevelExport` | `boolean` | Resource-level export |
| `CloudRunStatus` | `trackedServices` | `Map<string,string>` | Tracked APIs |

### `std-daemon`

keeps one long-running child process (a browser, an emulator suite, a local server) alive for the program. DAEMON_START carries the arguments and an optional environment: the atom first connects to the readyHost and readyPort knobs, and a port that already accepts a connection answers DAEMON_READY { pid: 0, reused: true } without starting anything. Otherwise it spawns the first of the commands knob that exists, detached (its own session, no piped stream, so it outlives the program), and probes the ready port every pollMs milliseconds until it accepts a connection (DAEMON_READY { pid, reused: false }) or readyTimeoutMs has passed (DAEMON_FAILED daemon_timeout; the child is left running). The child runs in the cwd knob's directory (the host's working directory when it is empty) with exactly the environment the run's env names, with the inheritEnv knob's host variables passed through. The priority knob sets the child's CPU scheduling priority (normal, or low to run it below the program). DAEMON_STOP sends TERM to the process this atom started and answers DAEMON_STOPPED; a reused process is never stopped, and a stop with nothing started answers daemon_idle. DAEMON_FAILED codes: daemon_busy (a start while one is starting or running), daemon_spawn_failed (no command could start), daemon_timeout, daemon_host_failed (a connect, close or kill failed) and daemon_idle. The commands knob is matched exactly against the exec grant, and the ready host and port against the net grant, of the program that composes this atom.

```clojure
uses Daemon from "std/behaviors/std-daemon"
```

Entity: `DaemonProcess` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Daemon` | `DAEMON_STOP`, `DAEMON_START`, `DAEMON_PROBE`, `DAEMON_PORT_UP`, `DAEMON_PORT_DOWN`, `DAEMON_SPAWN_NEXT`, `DAEMON_SPAWNED`, `DAEMON_SPAWN_FAILED`, `DAEMON_POLL`, `DAEMON_HOST_FAILED`, `DAEMON_KILLED` | `DAEMON_READY`, `DAEMON_FAILED`, `DAEMON_STOPPED`, `DAEMON_PROBE`, `DAEMON_POLL`, `DAEMON_SPAWN_NEXT`, `DAEMON_PORT_UP`, `DAEMON_PORT_DOWN`, `DAEMON_SPAWNED`, `DAEMON_SPAWN_FAILED`, `DAEMON_KILLED`, `DAEMON_HOST_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Daemon` | `commands` | `[DaemonCommand]` | Commands |
| `Daemon` | `cwd` | `string` | Working directory |
| `Daemon` | `inheritEnv` | `[string]` | Host variables inherited |
| `Daemon` | `pollMs` | `number` | Poll interval |
| `Daemon` | `priority` | `string` | Scheduling priority |
| `Daemon` | `readyHost` | `string` | Ready host |
| `Daemon` | `readyPort` | `number` | Ready port |
| `Daemon` | `readyTimeoutMs` | `number` | Ready timeout |

### `std-db-backup`

a nightly dump of each Postgres database in the databases knob to S3-compatible storage through std-storage, kept for a number of days, and a restore. Every hour a tick checks the UTC hour against the hourUtc knob and, once a UTC day at that hour (or on BACKUP_RUN at any time), it takes the databases one after another: pg_dump (a plain SQL dump over host, port and user, run by a std-cli runner) is gzipped and uploaded as <prefix><box>/<database>/<YYYY-MM-DD>.sql.gz, BACKUP_DONE { database, key, bytes } answers it, and the keys under <prefix><box>/<database>/ whose day is keepDays or more days before today are deleted. A database whose dump or upload fails answers BACKUP_FAILED { database, error } and the next database still runs; a failed retention delete answers BACKUP_FAILED with an error starting retention: after the BACKUP_DONE of that database. An operator reaches it only over the inbound hook db-backup (POST /api/hooks/db-backup), which verifies the x-fleet-key header against the ORB_FLEET_KEY credential (an unverified request answers 401 and runs nothing): { op: "run" } starts BACKUP_RUN and answers 202, or 409 while another backup or restore runs or before the box is named; { op: "restore", database, key } starts RESTORE and answers 202, 409 while busy, or 400 without both fields; { op: "status" } answers 200 { box, phase, lastDay, database, key, outcomes }, outcomes being the BACKUP_DONE, BACKUP_FAILED, RESTORE_DONE and RESTORE_FAILED payloads of the last run or restore, each with its event name; any other op answers 400. No client event starts a backup or a restore. RESTORE { database, key } downloads the object, gunzips it and pipes it into psql (ON_ERROR_STOP on) against the named database, which must exist, answering RESTORE_DONE { database, key } or RESTORE_FAILED { database, key, error }. One backup or restore runs at a time; a request that arrives while another runs is skipped (BACKUP_RUN) or answers RESTORE_FAILED (RESTORE). The box name is the ORB_BOX environment variable. The database password is never read by the program: the children read the .pgpass file the passFile knob names, through PGPASSFILE. The bucket is StorageClient's bucket knob, which the composer sets; the store's host, region and access key id are the DB_BACKUP_S3_HOST, DB_BACKUP_S3_REGION and DB_BACKUP_S3_ACCESS_KEY_ID environment variables and its secret the DB_BACKUP_S3_SECRET_ACCESS_KEY credential. The dump is held in memory whole. Subject-agnostic: it knows nothing of what the databases hold.

```clojure
uses DbBackup from "std/behaviors/std-db-backup"
```

Entity: `DbBackupRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DumpCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `PsqlCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `DbBackup` | `DB_BOX`, `DB_BOX_UNREAD`, `BACKUP_ASKED`, `BACKUP_RUN`, `DB_NEXT`, `DB_DUMPED`, `DB_DUMP_REFUSED`, `DB_UPLOADED`, `DB_CLEAN`, `DB_LISTED`, `DB_DELETE`, `DB_DELETED`, `DB_STORE_FAILED`, `RESTORE`, `DB_DOWNLOADED`, `DB_UNPACKED`, `DB_RESTORED`, `DB_RESTORE_REFUSED` | `BACKUP_DONE`, `BACKUP_FAILED`, `RESTORE_DONE`, `RESTORE_FAILED`, `BACKUP_RUN`, `RESTORE`, `BACKUP_ANSWERED`, `DB_UNPACKED`, `DB_NEXT`, `DB_CLEAN`, `DB_DELETE`, `DB_DUMP_EXEC`, `DB_PSQL_EXEC`, `STORAGE_UPLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_DOWNLOAD` |
| `StorageClient` | `STORAGE_UPLOAD`, `STORAGE_UPLOAD_MANY`, `STORAGE_DOWNLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_GET_SIGNED_URL`, `STORAGE_DO_UPLOAD`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL` | `STORAGE_UPLOADED_MANY`, `STORAGE_FAILED`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_UPLOAD`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL`, `STORAGE_REQUEST` |
| `StorageGate` | `STORAGE_ENV_HOST`, `STORAGE_ENV_HOST_UNREAD`, `STORAGE_ENV_REGION`, `STORAGE_ENV_REGION_UNREAD`, `STORAGE_ENV_KEY_ID`, `STORAGE_ENV_KEY_ID_UNREAD`, `STORAGE_ENV_PUBLIC`, `STORAGE_ENV_PUBLIC_UNREAD`, `STORAGE_REQUEST` | `STORAGE_FAILED`, `STORAGE_READY` |
| `StorageCall` | `STORAGE_CALL_READY`, `STORAGE_ATTEMPT`, `STORAGE_GAVE_UP`, `STORAGE_PUT_REPLIED`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_DOWNLOAD_REPLIED`, `STORAGE_LIST_REPLIED`, `STORAGE_DELETE_REPLIED`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_HTTP_FAILED`, `STORAGE_SIGN_FAILED`, `STORAGE_CLEAR`, `STORAGE_SIGN`, `STORAGE_SIGNED`, `STORAGE_SIGV4_FAILED` | `STORAGE_UPLOADED`, `STORAGE_DOWNLOADED`, `STORAGE_LISTED`, `STORAGE_DELETED`, `STORAGE_SIGNED_URL`, `STORAGE_FAILED`, `STORAGE_BATCH_DONE`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_SIGN_FAILED`, `STORAGE_SIGN`, `STORAGE_SIGV4`, `STORAGE_HTTP_SEND`, `STORAGE_RETRY_START`, `STORAGE_RETRY_FAILED`, `STORAGE_RETRY_END`, `STORAGE_CLEAR` |
| `StorageSigner` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |
| `StorageKeyed` | `STORAGE_NET_SEND`, `STORAGE_NET_CANCEL`, `KEY_REFUSED` | `STORAGE_NET_KEY_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `StorageHttp` | `HC_CLOSED`, `STORAGE_NET_ROW_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `STORAGE_NET_ROW_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `STORAGE_NET_REPLIED`, `HTTP_STREAM_EVENT`, `STORAGE_NET_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `StorageTimeout` | `STORAGE_CLOCK_START`, `STORAGE_CLOCK_SUCCEEDED`, `STORAGE_CLOCK_FAILED`, `STORAGE_CLOCK_CANCEL`, `STORAGE_CLOCK_TIMER_DUE` | `STORAGE_CLOCK_STARTED`, `STORAGE_CLOCK_COMPLETED`, `STORAGE_CLOCK_ASK_FAILED`, `STORAGE_CLOCK_TIMED_OUT`, `STORAGE_CLOCK_TIMER_DUE` |
| `StorageRetry` | `STORAGE_RUN_START`, `STORAGE_RUN_SUCCEEDED`, `STORAGE_RUN_FAILED`, `STORAGE_RUN_CANCEL`, `STORAGE_RUN_TIMER_DUE` | `STORAGE_RUN_ATTEMPT`, `STORAGE_RUN_SCHEDULED`, `STORAGE_RUN_COMPLETED`, `STORAGE_RUN_GAVE_UP`, `STORAGE_RUN_TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DumpCli` | `binaryOutput` | `boolean` | Binary output |
| `DumpCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `DumpCli` | `cwd` | `string` | Working directory |
| `DumpCli` | `env` | `Map<string,string>` | Environment |
| `DumpCli` | `lines` | `boolean` | Line events |
| `DumpCli` | `passEnv` | `[string]` | Host variables passed through |
| `DumpCli` | `priority` | `string` | Scheduling priority |
| `DumpCli` | `stdio` | `string` | Standard streams |
| `DumpCli` | `stepOwner` | `string` |  |
| `PsqlCli` | `binaryOutput` | `boolean` | Binary output |
| `PsqlCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `PsqlCli` | `cwd` | `string` | Working directory |
| `PsqlCli` | `env` | `Map<string,string>` | Environment |
| `PsqlCli` | `lines` | `boolean` | Line events |
| `PsqlCli` | `passEnv` | `[string]` | Host variables passed through |
| `PsqlCli` | `priority` | `string` | Scheduling priority |
| `PsqlCli` | `stdio` | `string` | Standard streams |
| `PsqlCli` | `stepOwner` | `string` |  |
| `DbBackup` | `databases` | `[string]` | Databases |
| `DbBackup` | `dumpArgs` | `[string]` | Extra pg_dump arguments |
| `DbBackup` | `host` | `string` | Postgres host |
| `DbBackup` | `hourUtc` | `number` | Hour of the nightly run |
| `DbBackup` | `keepDays` | `number` | Days kept in the bucket |
| `DbBackup` | `maxRestoreBytes` | `number` | Largest restore |
| `DbBackup` | `passFile` | `string` | Password file |
| `DbBackup` | `port` | `number` | Postgres port |
| `DbBackup` | `prefix` | `string` | Key prefix |
| `DbBackup` | `sslmode` | `string` | SSL mode |
| `DbBackup` | `user` | `string` | Postgres user |
| `DbBackup` | `userPerDatabase` | `boolean` | One role per database |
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

### `std-db-board`

explore the Postgres databases of the central orb boxes, each answering std-db-explore's db-explore hook: the local box (127.0.0.1:8088) and, when its host is set, the remote box, each read by its own std-http-client whose credential knob puts the box's fleet key in the x-fleet-key header (the program never holds it). Pick a box and its databases list (name and size); pick a database and its schema draws as a graph-canvas, one node per table (its estimated row count as the badge, grouped by schema) and one edge per foreign key from the referencing table to the referenced one, labelled with its column and delete rule, an edge whose key is not validated drawn in the warning colour and marked not validated. Pick a table (a node or the table list) for its columns, keys and a page of its rows (pageSize rows, Next and Previous page through them); the Query section runs an operator's own read-only statement on the database and shows its rows. Every ask is a std-db-explore job: start, then poll every pollMs on the composed std-delay until it is done or failed; an ask made while one is in flight waits and replaces any other waiting ask. Nothing it sends can write: the box checks each statement and runs it in a read-only session.

```clojure
uses DbBoard from "std/behaviors/std-db-board"
```

Entity: `DbBoardRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DbbLocalHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `DbbLocalHttp` | `HC_CLOSED`, `DBB_LOCAL_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `DBB_LOCAL_REPLIED`, `HTTP_STREAM_EVENT`, `DBB_LOCAL_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DbbRemoteHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `DbbRemoteHttp` | `HC_CLOSED`, `DBB_REMOTE_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `DBB_REMOTE_REPLIED`, `HTTP_STREAM_EVENT`, `DBB_REMOTE_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `DbbDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `DbBoard` | `DBB_ASK`, `DBB_START`, `DBB_SEND`, `DBB_REPLIED`, `DBB_UNREACHED`, `DBB_ELAPSED` | `DBB_LOCAL_SEND`, `DBB_REMOTE_SEND`, `DBB_START`, `DBB_SEND`, `DBB_WAIT`, `DBB_SHOW_RUNNING`, `DBB_SHOW_DONE`, `DBB_SHOW_FAILED` |
| `DbBoardView` | `BOARD_OPEN`, `REFRESH_CLICKED`, `BOX_PICKED`, `DATABASE_PICKED`, `SECTION_PICKED`, `TABLE_PICKED`, `KEY_PICKED`, `TABLE_ROW_PICKED`, `QUERY_ROW_PICKED`, `NODE_PICKED`, `PAGE_NEXT`, `PAGE_PREV`, `PAGE_ASKED`, `SQL_CHANGED`, `QUERY_CLICKED`, `SHOW_RUNNING`, `SHOW_FAILED`, `SHOW_DONE` | `DBB_ASK`, `PAGE_ASKED`, `REFRESH_CLICKED`, `SQL_CHANGED`, `QUERY_CLICKED`, `PAGE_NEXT`, `PAGE_PREV`, `DBB_COLUMN_OPENED`, `DBB_ROW_OPENED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DbbLocalHttp` | `alpn` | `[string]` | ALPN |
| `DbbLocalHttp` | `bodyMethods` | `[string]` | Body methods |
| `DbbLocalHttp` | `chunkSizePattern` | `string` | Chunk size |
| `DbbLocalHttp` | `credential` | `secret` | Credential |
| `DbbLocalHttp` | `credentialEncode` | `string` | Credential encode |
| `DbbLocalHttp` | `credentialHeader` | `string` | Credential header |
| `DbbLocalHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `DbbLocalHttp` | `credentialIn` | `string` | Credential placement |
| `DbbLocalHttp` | `credentialName` | `string` | Credential name |
| `DbbLocalHttp` | `credentialOptional` | `boolean` | Credential optional |
| `DbbLocalHttp` | `credentialPrefix` | `string` | Credential prefix |
| `DbbLocalHttp` | `credentialScope` | `string` | Credential scope |
| `DbbLocalHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `DbbLocalHttp` | `framingHeaders` | `[string]` | Framing headers |
| `DbbLocalHttp` | `hexDigits` | `string` | Hex digits |
| `DbbLocalHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `DbbLocalHttp` | `keepAlive` | `boolean` | Keep the connection |
| `DbbLocalHttp` | `lengthPattern` | `string` | Content length |
| `DbbLocalHttp` | `maxBody` | `number` | Largest body |
| `DbbLocalHttp` | `maxHead` | `number` | Largest head |
| `DbbLocalHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `DbbLocalHttp` | `pool` | `string` | Connection pool |
| `DbbLocalHttp` | `poolUses` | `number` | Calls per pooled socket |
| `DbbLocalHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `DbbLocalHttp` | `recvBytes` | `number` | Read size |
| `DbbLocalHttp` | `serverName` | `string` | Server name |
| `DbbLocalHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `DbbLocalHttp` | `statusLinePattern` | `string` | Status line |
| `DbbLocalHttp` | `stepOwner` | `string` |  |
| `DbbLocalHttp` | `streams` | `[string]` | Streams |
| `DbbLocalHttp` | `targetPattern` | `string` | Target |
| `DbbLocalHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `DbbLocalHttp` | `tokenPattern` | `string` | Token |
| `DbbLocalHttp` | `valuePattern` | `string` | Header value |
| `DbbRemoteHttp` | `alpn` | `[string]` | ALPN |
| `DbbRemoteHttp` | `bodyMethods` | `[string]` | Body methods |
| `DbbRemoteHttp` | `chunkSizePattern` | `string` | Chunk size |
| `DbbRemoteHttp` | `credential` | `secret` | Credential |
| `DbbRemoteHttp` | `credentialEncode` | `string` | Credential encode |
| `DbbRemoteHttp` | `credentialHeader` | `string` | Credential header |
| `DbbRemoteHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `DbbRemoteHttp` | `credentialIn` | `string` | Credential placement |
| `DbbRemoteHttp` | `credentialName` | `string` | Credential name |
| `DbbRemoteHttp` | `credentialOptional` | `boolean` | Credential optional |
| `DbbRemoteHttp` | `credentialPrefix` | `string` | Credential prefix |
| `DbbRemoteHttp` | `credentialScope` | `string` | Credential scope |
| `DbbRemoteHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `DbbRemoteHttp` | `framingHeaders` | `[string]` | Framing headers |
| `DbbRemoteHttp` | `hexDigits` | `string` | Hex digits |
| `DbbRemoteHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `DbbRemoteHttp` | `keepAlive` | `boolean` | Keep the connection |
| `DbbRemoteHttp` | `lengthPattern` | `string` | Content length |
| `DbbRemoteHttp` | `maxBody` | `number` | Largest body |
| `DbbRemoteHttp` | `maxHead` | `number` | Largest head |
| `DbbRemoteHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `DbbRemoteHttp` | `pool` | `string` | Connection pool |
| `DbbRemoteHttp` | `poolUses` | `number` | Calls per pooled socket |
| `DbbRemoteHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `DbbRemoteHttp` | `recvBytes` | `number` | Read size |
| `DbbRemoteHttp` | `serverName` | `string` | Server name |
| `DbbRemoteHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `DbbRemoteHttp` | `statusLinePattern` | `string` | Status line |
| `DbbRemoteHttp` | `stepOwner` | `string` |  |
| `DbbRemoteHttp` | `streams` | `[string]` | Streams |
| `DbbRemoteHttp` | `targetPattern` | `string` | Target |
| `DbbRemoteHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `DbbRemoteHttp` | `tokenPattern` | `string` | Token |
| `DbbRemoteHttp` | `valuePattern` | `string` | Header value |
| `DbbDelay` | `delayMs` | `number` | Delay (ms) |
| `DbBoard` | `pollMs` | `number` | Poll interval |
| `DbBoardView` | `bodyContent` | `node` | Body content tree |
| `DbBoardView` | `boxes` | `[string]` | Boxes |
| `DbBoardView` | `columnOpenEvent` | `event` | On column click |
| `DbBoardView` | `pageSize` | `number` | Rows per page |
| `DbBoardView` | `rowOpenEvent` | `event` | On row click |
| `DbBoardView` | `title` | `string` |  |

### `std-db-explore`

read-only exploration of the databases on one Postgres server, as jobs an operator starts and polls over the inbound hook db-explore (POST /api/hooks/db-explore), which verifies the x-fleet-key header against the ORB_FLEET_KEY credential (unset answers 401 and runs nothing). `{ op: "start", kind, database, table, schema, sql, limit, offset }` queues a job and answers 202 { job }: kind databases lists the server's databases (name, bytes) from the database in the database knob; schema answers one row per table (kind table, its estimated row count), per column (kind column, its type, nullability and position) and per primary or foreign key (kind key: name, columns, the referenced table and columns, validated, and the delete rule as Postgres codes it: a no action, r restrict, c cascade, n set null, d set default) of the named database; rows answers a page of a table (limit rows from offset, ordered by its first column); query runs the operator's own statement. `{ op: "poll", job }` answers 200 with the job: status queued, running, done or failed, the error and SQLSTATE of a failed one, and the rows, columns and row count of a done one; an unknown job answers 404. One job runs at a time through std-postgres, the rest wait in order; every statement is checked by std-sql-select-guard (one SELECT or WITH, no writing keyword) and runs in a read-only session with the session's statement timeout, so nothing a job runs can write. Postgres health is sampled, not polled: every healthMs (0 never samples) the atom queues five internal statements of its own on the same runner, behind any operator job and never reachable from the hook (they are not in the job list, so a poll for them answers 404), on the catalog database: the sizes of the databases, the client connections by database and state, the server's max_connections, the statements running longer than five seconds, and the top fifteen statements by total execution time from pg_stat_statements (that last one needs the extension: without it topError carries the message and the rest of the sample stands). When the last statement ends the sample is committed whole; a failed statement sets error and the previous sample's values for it stay. `{ op: "health" }` answers 200 at once with the last sample { sampledAt, databases: [{ name, bytes }], connections: [{ database, state, count }], maxConnections, longRunning: [{ pid, database, state, seconds, query }], top: [{ database, calls, totalMs, meanMs, rows, query }], topError, error } (sampledAt null before the first). A finished job is kept for jobTtlMs after it ends. A database is named into the connection URL percent-encoded; the login is the user in urlBase with the password credential of the Postgres session.

```clojure
uses DbExplore from "std/behaviors/std-db-explore"
```

Entity: `DbExploreRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DbExplore` | `DB_ASKED`, `HEALTH_SAMPLE`, `HEALTH_STEP`, `DB_NEXT`, `DB_RESULT`, `DB_FAILED` | `HEALTH_SAMPLE`, `HEALTH_STEP`, `DB_ANSWERED`, `DB_NEXT`, `PG_QUERY` |
| `PostgresClient` | `PG_QUERY`, `SQL_GUARD_CHECKED`, `SQL_ROWS`, `SQL_FAILED`, `STORE_FAILED` | `PG_RESULT`, `PG_FAILED`, `SQL_GUARD_CHECK`, `ROWS_SQL` |
| `PostgresSession` | `PG_KINDS_KEPT`, `PG_KINDS_UNKEPT`, `PG_BROKEN`, `REPLY_TIMER_ELAPSED`, `REPLY_SHUT`, `PG_CLOSED`, `PG_POOLED`, `PG_POOL_COUNTED`, `PG_POOL_PUT_FAILED`, `PG_TERMINATED`, `ROWS_QUERY`, `ROWS_WRITE`, `ROWS_ENSURE_INDEXES`, `ROW_READ`, `ROW_LIST`, `ROWS_SQL`, `PG_FINISH`, `PG_CONNECTED`, `PG_IO_FAILED`, `PG_OPEN`, `PG_SLOT_GRANTED`, `PG_POOL_LISTED`, `PG_POOL_TAKEN`, `PG_POOL_FAILED`, `PG_PING_SENT`, `PG_PONG`, `PG_PING_FAILED`, `PG_RECEIVED`, `PG_PROOF_FAILED`, `PG_NONCE_DRAWN`, `PG_NONCE_FAILED`, `PG_FRAME`, `PG_FLUSH`, `PG_PLAN`, `PG_KINDS`, `PG_KINDED`, `PG_KINDS_CACHED`, `PG_KINDS_UNCACHED`, `PG_BUILD`, `PG_COMPOSE`, `PG_OP`, `PG_OPPED`, `PG_OUTCOME`, `PG_RECORD` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `ROWS_INDEXES_ENSURED`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `SQL_ROWS`, `SQL_FAILED`, `PG_WIRE_SENT`, `PG_BROKEN`, `PG_BUILD`, `PG_CLOSED`, `PG_TERMINATED`, `PG_POOL_TAKEN`, `PG_POOL_FAILED`, `PG_OPEN`, `PG_POOLED`, `PG_POOL_PUT_FAILED`, `PG_PING_SENT`, `PG_PING_FAILED`, `PG_PONG`, `PG_COMPOSE`, `PG_CONNECTED`, `PG_FINISH`, `PG_FLUSH`, `PG_FRAME`, `PG_IO_FAILED`, `PG_KINDED`, `PG_KINDS`, `PG_KINDS_CACHED`, `PG_KINDS_UNCACHED`, `PG_KINDS_KEPT`, `PG_KINDS_UNKEPT`, `PG_NONCE_DRAWN`, `PG_NONCE_FAILED`, `PG_OP`, `PG_OPPED`, `PG_OUTCOME`, `PG_PLAN`, `PG_PROOF_FAILED`, `PG_RECEIVED`, `PG_RECORD`, `PG_SLOT_ASK`, `REPLY_WAIT`, `REPLY_WAIT_DONE`, `REPLY_SHUT` |
| `PostgresReplyTimer` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `PostgresGuard` | `SQL_GUARD_CHECK` | `SQL_GUARD_CHECKED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DbExplore` | `database` | `string` | Catalog database |
| `DbExplore` | `healthMs` | `number` | Health interval |
| `DbExplore` | `jobTtlMs` | `number` | Job lifetime |
| `DbExplore` | `pageSize` | `number` | Rows per page |
| `DbExplore` | `urlBase` | `string` | Server URL |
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

### `std-dependency-audit`

audits the dependencies of one or more projects under the root knob's directory. AUDIT names the projects (paths relative to root); each one is a Node project when it has a package.json and a Python project when it has a requirements.txt, pyproject.toml or setup.py. A Node project runs its package manager's audit and outdated checks (pnpm when a pnpm-lock.yaml or pnpm-workspace.yaml is present, npm otherwise) and checks its .npmrc, lock file, audit script and the node version; a Python project runs safety over its requirements file, pip's outdated list, and checks pinning, a virtual environment, Bandit config, pyproject security tools and the python3 version. Every command runs through std-cli under the exec grant. AUDIT_DONE answers once with the run's progress lines (the scanned, skipped and failed projects) and the report as console text (ANSI colours), compact JSON and SARIF 2.1.0, the counts, and the exit code a CI step would use for the failOn level; AUDIT_FAILED answers a run asked for while another is in flight. A missing path or an unrecognised project is logged and skipped.

```clojure
uses DependencyAudit from "std/behaviors/std-dependency-audit"
```

Entity: `AuditRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PnpmCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `NpmCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `NodeCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `SafetyCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `PipCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `PythonCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `DependencyAuditor` | `AUDIT`, `AUD_REPORT`, `AUD_STARTED`, `AUD_CLOCK_FAILED`, `AUD_NEXT`, `AUD_PROJECT_CHECKED`, `AUD_PROJECT_MISSING`, `AUD_CHECK`, `AUD_CHECKED`, `AUD_CHECK_FAILED`, `AUD_DETECT`, `AUD_PACKAGE_READ`, `AUD_PACKAGE_UNREAD`, `AUD_NODE_CONFIG`, `AUD_NPMRC_READ`, `AUD_NPMRC_UNREAD`, `AUD_NODE_AUDIT`, `AUD_RAN`, `AUD_RUN_FAILED`, `AUD_NODE_OUTDATED`, `AUD_NODE_VERSION`, `AUD_PY_START`, `AUD_PYPROJECT_READ`, `AUD_SETUP_READ`, `AUD_PY_META_UNREAD`, `AUD_PY_REQUIREMENTS`, `AUD_REQUIREMENTS_READ`, `AUD_REQUIREMENTS_UNREAD`, `AUD_PY_SAFETY`, `AUD_PY_OUTDATED`, `AUD_PY_CONFIG`, `AUD_PACKAGE_DONE`, `AUD_ENDED`, `AUD_END_CLOCK_FAILED` | `AUDIT_DONE`, `AUDIT_FAILED`, `AUD_PNPM_RUN`, `AUD_NPM_RUN`, `AUD_NODE_RUN`, `AUD_SAFETY_RUN`, `AUD_PIP_RUN`, `AUD_PYTHON_RUN`, `AUD_STARTED`, `AUD_CLOCK_FAILED`, `AUD_ENDED`, `AUD_END_CLOCK_FAILED`, `AUD_NEXT`, `AUD_PROJECT_CHECKED`, `AUD_PROJECT_MISSING`, `AUD_CHECK`, `AUD_CHECKED`, `AUD_CHECK_FAILED`, `AUD_DETECT`, `AUD_PACKAGE_READ`, `AUD_PACKAGE_UNREAD`, `AUD_NODE_CONFIG`, `AUD_NPMRC_READ`, `AUD_NPMRC_UNREAD`, `AUD_NODE_AUDIT`, `AUD_NODE_OUTDATED`, `AUD_NODE_VERSION`, `AUD_PY_START`, `AUD_PYPROJECT_READ`, `AUD_SETUP_READ`, `AUD_PY_META_UNREAD`, `AUD_PY_REQUIREMENTS`, `AUD_REQUIREMENTS_READ`, `AUD_REQUIREMENTS_UNREAD`, `AUD_PY_SAFETY`, `AUD_PY_OUTDATED`, `AUD_PY_CONFIG`, `AUD_PACKAGE_DONE`, `AUD_REPORT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PnpmCli` | `binaryOutput` | `boolean` | Binary output |
| `PnpmCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `PnpmCli` | `cwd` | `string` | Working directory |
| `PnpmCli` | `env` | `Map<string,string>` | Environment |
| `PnpmCli` | `lines` | `boolean` | Line events |
| `PnpmCli` | `passEnv` | `[string]` | Host variables passed through |
| `PnpmCli` | `priority` | `string` | Scheduling priority |
| `PnpmCli` | `stdio` | `string` | Standard streams |
| `PnpmCli` | `stepOwner` | `string` |  |
| `NpmCli` | `binaryOutput` | `boolean` | Binary output |
| `NpmCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `NpmCli` | `cwd` | `string` | Working directory |
| `NpmCli` | `env` | `Map<string,string>` | Environment |
| `NpmCli` | `lines` | `boolean` | Line events |
| `NpmCli` | `passEnv` | `[string]` | Host variables passed through |
| `NpmCli` | `priority` | `string` | Scheduling priority |
| `NpmCli` | `stdio` | `string` | Standard streams |
| `NpmCli` | `stepOwner` | `string` |  |
| `NodeCli` | `binaryOutput` | `boolean` | Binary output |
| `NodeCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `NodeCli` | `cwd` | `string` | Working directory |
| `NodeCli` | `env` | `Map<string,string>` | Environment |
| `NodeCli` | `lines` | `boolean` | Line events |
| `NodeCli` | `passEnv` | `[string]` | Host variables passed through |
| `NodeCli` | `priority` | `string` | Scheduling priority |
| `NodeCli` | `stdio` | `string` | Standard streams |
| `NodeCli` | `stepOwner` | `string` |  |
| `SafetyCli` | `binaryOutput` | `boolean` | Binary output |
| `SafetyCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `SafetyCli` | `cwd` | `string` | Working directory |
| `SafetyCli` | `env` | `Map<string,string>` | Environment |
| `SafetyCli` | `lines` | `boolean` | Line events |
| `SafetyCli` | `passEnv` | `[string]` | Host variables passed through |
| `SafetyCli` | `priority` | `string` | Scheduling priority |
| `SafetyCli` | `stdio` | `string` | Standard streams |
| `SafetyCli` | `stepOwner` | `string` |  |
| `PipCli` | `binaryOutput` | `boolean` | Binary output |
| `PipCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `PipCli` | `cwd` | `string` | Working directory |
| `PipCli` | `env` | `Map<string,string>` | Environment |
| `PipCli` | `lines` | `boolean` | Line events |
| `PipCli` | `passEnv` | `[string]` | Host variables passed through |
| `PipCli` | `priority` | `string` | Scheduling priority |
| `PipCli` | `stdio` | `string` | Standard streams |
| `PipCli` | `stepOwner` | `string` |  |
| `PythonCli` | `binaryOutput` | `boolean` | Binary output |
| `PythonCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `PythonCli` | `cwd` | `string` | Working directory |
| `PythonCli` | `env` | `Map<string,string>` | Environment |
| `PythonCli` | `lines` | `boolean` | Line events |
| `PythonCli` | `passEnv` | `[string]` | Host variables passed through |
| `PythonCli` | `priority` | `string` | Scheduling priority |
| `PythonCli` | `stdio` | `string` | Standard streams |
| `PythonCli` | `stepOwner` | `string` |  |
| `DependencyAuditor` | `env` | `Map<string,string>` | Environment |
| `DependencyAuditor` | `markers` | `[string]` | Marker files |
| `DependencyAuditor` | `root` | `string` | Projects root |

### `std-deploy-host`

deploys resolved apps and the orb runtime to one server over ssh and rsync, or to this machine when the host knob is local. The knobs are host (the ssh target, e.g. deploy@box, or local to run every server command here through sh -c), root (default /srv/orb), runtime (docker or systemd), service (the systemd unit), image (the docker image name), healthUrl, keep (releases kept per app and docker images kept, default 3) and systemctlArgs. Apps deploy concurrently, one row of AppRelease per app (`per @payload.app`, EXEC-STEP-1a): DEPLOY_APP { app, localDir } asks the server for the highest number under <root>/apps/<app>/releases (the release folders are the app's history) and takes the next one, n, rsyncs localDir/ to <root>/apps/<app>/releases/<n>/, then on the server moves a plain current directory left by an older deploy to releases/0, points current at releases/<n> with a relative link swapped in by one rename (so a reader sees the old release or the new one, never neither), removes releases beyond keep, and answers APP_DEPLOYED { app, version }, or DEPLOY_FAILED { app, step, error } naming the failed step (config, busy, number, rsync, link); a failed rsync or link leaves current where it was, and an app deploy restarts nothing: the central host serves the new release when it sees the link change. A second DEPLOY_APP for an app in flight answers DEPLOY_FAILED step busy; other apps are not held. The exclusive calls run only while no app deploy is in flight and refuse as busy otherwise: DEPLOY_RUNTIME { contextDir, stackDir, tag } (runtime docker) rsyncs the build context to <root>/build/ and the stack files to <root>/stack/ (its .env is never touched), builds <image>:<tag> on the server, puts the context's central/ folder (the host program the image serves), when it has one, in place of <root>/central (the one before is kept as central.prev), reads the ORB_IMAGE the stack ran, writes the call's env (each key one KEY=value line, the .env before kept as .env.prev; nothing when env is empty) and ORB_IMAGE=<image>:<tag> into <root>/stack/.env, links <root>/stack/srv to .. (the root, so a relative local root works too), makes each ownedDirs folder under root and hands it to the owner knob's uid:gid when both are set (a folder another user made since is writable again), runs docker compose up -d and checks healthUrl with curl; a failed health check or start puts central.prev, .env.prev (when env was written) and the previous ORB_IMAGE back, starts it again and answers RUNTIME_ROLLED_BACK { error }, success removes the image's tags beyond keep and answers RUNTIME_DEPLOYED { image }. DEPLOY_BINARY { localPath } (runtime systemd) rsyncs the binary to <root>/bin/orb.new, keeps orb.prev, moves orb.new over orb, restarts the unit and checks healthUrl, rolling back to orb.prev on failure (BINARY_DEPLOYED, BINARY_ROLLED_BACK). An app spec with database { name } makes DEPLOY_APP first ensure a Postgres database and role of that name in <root>/stack's postgres service (created when absent, left alone when present, the role's password the stack's POSTGRES_PASSWORD, a line for it in <root>/stack/pgpass.d/pgpass owned by the owner knob; a failure answers DEPLOY_FAILED step database and ships nothing). A fleet app with no program is a prebuilt site: its clientBuild runs with sh -c, the shell origin as $1 and its client origin as $2 (step build), and <clientDir>/web-client is published with <clientDir>/web-shell as its shell build, with no server release. PUBLISH_CLIENT { app, dir, shellDir, authIssuer, googleClientId, authApp } copies the shell builds in shellDir, when given, to <root>/public/_shell/ (never replacing a published file: a build folder is named by its content), then a built web client to <root>/public/<app>/releases/<n>, writes __/auth.json { issuer, app, googleClientId } when authIssuer is set (app is authApp, the issuer client from the app spec's auth.app, else the app's own name) (else __/firebase/init.json from the clientFirebaseInit knob when that is set), swaps <root>/public/<app>/current by one rename and answers CLIENT_RELEASED { app, version } or CLIENT_RELEASE_FAILED { app, step, error } (config, busy, number, shell, rsync, publish). ROLLBACK_APP { app, version } points current at that release folder (APP_ROLLED_BACK). SET_STACK_ENV { name, value, apply } replaces the name's line in <root>/stack/.env and, when apply, runs docker compose up -d so the container takes it (STACK_ENV_SET). Every command is an argument array built from knobs and payload fields; paths and values inside a server command are single-quoted, an app name is letters, digits, dot, dash and underscore (not starting with a dot) so no name reaches a server shell or path as syntax, and every run is its own child on its own std-cli-keyed row, named by stage <app>|<step> or #<op>|<step>.

```clojure
uses DeployHost from "std/behaviors/std-deploy-host"
```

Entity: `DeployHostRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HostRsync` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `HostSsh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `HostSh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `HostCurl` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `HostRemote` | `REMOTE_RUN` | `REMOTE_SSH`, `REMOTE_SH` |
| `AppRelease` | `AR_CHECK`, `AR_START`, `AR_REMOTE_DONE`, `AR_REMOTE_FAILED`, `AR_RSYNC_DONE`, `AR_RSYNC_FAILED`, `AR_SAMPLE_PLAN`, `AR_FIT_OK` | `AR_DONE`, `AR_FAILED`, `AR_RSYNC_RUN`, `AR_REMOTE`, `AR_SAMPLE_PLAN`, `AR_FIT_OK`, `AR_CHECKED` |
| `DeployHost` | `DEPLOY_FLEET`, `DEPLOY_APP`, `PUBLISH_CLIENT`, `CR_DONE`, `CR_FAILED`, `AR_DONE`, `AR_FAILED`, `DEPLOY_RUNTIME`, `DEPLOY_BINARY`, `ROLLBACK_APP`, `DB_SEED`, `SET_STACK_ENV`, `AR_CHECKED`, `DH_RSYNC_DONE`, `DH_REMOTE_DONE`, `DH_RSYNC_FAILED`, `DH_REMOTE_FAILED`, `DH_CURL_DONE`, `DH_CURL_FAILED` | `APP_DEPLOYED`, `DEPLOY_FAILED`, `RUNTIME_DEPLOYED`, `RUNTIME_ROLLED_BACK`, `BINARY_DEPLOYED`, `BINARY_ROLLED_BACK`, `APP_ROLLED_BACK`, `DB_SEEDED`, `STACK_ENV_SET`, `CLIENT_RELEASED`, `CLIENT_RELEASE_FAILED`, `DH_CLIENT_START`, `DH_FLEET`, `DH_APP_FAILED`, `DH_APP_START`, `DH_RSYNC_RUN`, `DH_REMOTE`, `DH_APP_CHECK`, `DH_CURL_RUN` |
| `ClientRsync` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `ClientSsh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `ClientSh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `ClientRelease` | `CR_START`, `CR_REMOTE_DONE`, `CR_REMOTE_FAILED`, `CR_RSYNC_DONE`, `CR_RSYNC_FAILED` | `CR_DONE`, `CR_FAILED`, `CR_RSYNC_RUN`, `CR_SSH_RUN`, `CR_SH_RUN` |
| `FleetSh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `FleetOrb` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `FleetPlan` | `PLAN`, `FL_NEXT`, `CLIENT_PUBLISHED`, `INDEXES_PUBLISHED`, `CLIENT_PUBLISH_FAILED`, `INDEXES_PUBLISH_FAILED`, `FL_APP_DONE` | `FLEET_DONE`, `FL_NEXT`, `FL_PART_OK`, `FL_PART_BAD`, `FL_APP_START` |
| `FleetApp` | `FL_START`, `FL_SH_DONE`, `FL_SH_FAILED`, `FL_ORB_DONE`, `FL_ORB_FAILED`, `FL_SERVER_DONE`, `FL_SERVER_FAILED`, `FL_PART_DONE`, `FL_PART_FAILED` | `FL_DONE`, `FL_SH_RUN`, `FL_ORB_RUN`, `FL_DEPLOY_APP`, `CLIENT_PUBLISH`, `INDEXES_PUBLISH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HostRsync` | `binaryOutput` | `boolean` | Binary output |
| `HostRsync` | `commands` | `[std-cli::CliCommand]` | Commands |
| `HostRsync` | `cwd` | `string` | Working directory |
| `HostRsync` | `env` | `Map<string,string>` | Environment |
| `HostRsync` | `lines` | `boolean` | Line events |
| `HostRsync` | `passEnv` | `[string]` | Host variables passed through |
| `HostRsync` | `priority` | `string` | Scheduling priority |
| `HostRsync` | `stdio` | `string` | Standard streams |
| `HostRsync` | `stepOwner` | `string` |  |
| `HostSsh` | `binaryOutput` | `boolean` | Binary output |
| `HostSsh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `HostSsh` | `cwd` | `string` | Working directory |
| `HostSsh` | `env` | `Map<string,string>` | Environment |
| `HostSsh` | `lines` | `boolean` | Line events |
| `HostSsh` | `passEnv` | `[string]` | Host variables passed through |
| `HostSsh` | `priority` | `string` | Scheduling priority |
| `HostSsh` | `stdio` | `string` | Standard streams |
| `HostSsh` | `stepOwner` | `string` |  |
| `HostSh` | `binaryOutput` | `boolean` | Binary output |
| `HostSh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `HostSh` | `cwd` | `string` | Working directory |
| `HostSh` | `env` | `Map<string,string>` | Environment |
| `HostSh` | `lines` | `boolean` | Line events |
| `HostSh` | `passEnv` | `[string]` | Host variables passed through |
| `HostSh` | `priority` | `string` | Scheduling priority |
| `HostSh` | `stdio` | `string` | Standard streams |
| `HostSh` | `stepOwner` | `string` |  |
| `HostCurl` | `binaryOutput` | `boolean` | Binary output |
| `HostCurl` | `commands` | `[std-cli::CliCommand]` | Commands |
| `HostCurl` | `cwd` | `string` | Working directory |
| `HostCurl` | `env` | `Map<string,string>` | Environment |
| `HostCurl` | `lines` | `boolean` | Line events |
| `HostCurl` | `passEnv` | `[string]` | Host variables passed through |
| `HostCurl` | `priority` | `string` | Scheduling priority |
| `HostCurl` | `stdio` | `string` | Standard streams |
| `HostCurl` | `stepOwner` | `string` |  |
| `DeployHost` | `apiOrigin` | `string` | API origin |
| `DeployHost` | `appExtensions` | `[string]` |  |
| `DeployHost` | `clientFirebaseInit` | `string` | Client Firebase init |
| `DeployHost` | `healthUrl` | `string` | Health URL |
| `DeployHost` | `host` | `string` | SSH target |
| `DeployHost` | `image` | `string` | Image name |
| `DeployHost` | `keep` | `number` | Kept |
| `DeployHost` | `ownedDirs` | `[string]` | Owned folders |
| `DeployHost` | `owner` | `string` | Server user |
| `DeployHost` | `pruneBuildCache` | `boolean` | Clear build cache |
| `DeployHost` | `reloads` | `[StackReload]` | Reloads after start |
| `DeployHost` | `root` | `string` | Remote root |
| `DeployHost` | `runtime` | `string` | Runtime |
| `DeployHost` | `sampleSize` | `number` | Rows checked |
| `DeployHost` | `serverRoot` | `string` | Root inside the server |
| `DeployHost` | `service` | `string` | Service |
| `DeployHost` | `shellOrigin` | `string` | Shell origin |
| `DeployHost` | `stackMounts` | `[StackMount]` | Stack files per service |
| `DeployHost` | `systemctlArgs` | `[string]` | systemctl arguments |
| `DeployHost` | `workDir` | `string` | Work folder |
| `ClientRsync` | `binaryOutput` | `boolean` | Binary output |
| `ClientRsync` | `commands` | `[std-cli::CliCommand]` | Commands |
| `ClientRsync` | `cwd` | `string` | Working directory |
| `ClientRsync` | `env` | `Map<string,string>` | Environment |
| `ClientRsync` | `lines` | `boolean` | Line events |
| `ClientRsync` | `passEnv` | `[string]` | Host variables passed through |
| `ClientRsync` | `priority` | `string` | Scheduling priority |
| `ClientRsync` | `stdio` | `string` | Standard streams |
| `ClientRsync` | `stepOwner` | `string` |  |
| `ClientSsh` | `binaryOutput` | `boolean` | Binary output |
| `ClientSsh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `ClientSsh` | `cwd` | `string` | Working directory |
| `ClientSsh` | `env` | `Map<string,string>` | Environment |
| `ClientSsh` | `lines` | `boolean` | Line events |
| `ClientSsh` | `passEnv` | `[string]` | Host variables passed through |
| `ClientSsh` | `priority` | `string` | Scheduling priority |
| `ClientSsh` | `stdio` | `string` | Standard streams |
| `ClientSsh` | `stepOwner` | `string` |  |
| `ClientSh` | `binaryOutput` | `boolean` | Binary output |
| `ClientSh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `ClientSh` | `cwd` | `string` | Working directory |
| `ClientSh` | `env` | `Map<string,string>` | Environment |
| `ClientSh` | `lines` | `boolean` | Line events |
| `ClientSh` | `passEnv` | `[string]` | Host variables passed through |
| `ClientSh` | `priority` | `string` | Scheduling priority |
| `ClientSh` | `stdio` | `string` | Standard streams |
| `ClientSh` | `stepOwner` | `string` |  |
| `FleetSh` | `binaryOutput` | `boolean` | Binary output |
| `FleetSh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `FleetSh` | `cwd` | `string` | Working directory |
| `FleetSh` | `env` | `Map<string,string>` | Environment |
| `FleetSh` | `lines` | `boolean` | Line events |
| `FleetSh` | `passEnv` | `[string]` | Host variables passed through |
| `FleetSh` | `priority` | `string` | Scheduling priority |
| `FleetSh` | `stdio` | `string` | Standard streams |
| `FleetSh` | `stepOwner` | `string` |  |
| `FleetOrb` | `binaryOutput` | `boolean` | Binary output |
| `FleetOrb` | `commands` | `[std-cli::CliCommand]` | Commands |
| `FleetOrb` | `cwd` | `string` | Working directory |
| `FleetOrb` | `env` | `Map<string,string>` | Environment |
| `FleetOrb` | `lines` | `boolean` | Line events |
| `FleetOrb` | `passEnv` | `[string]` | Host variables passed through |
| `FleetOrb` | `priority` | `string` | Scheduling priority |
| `FleetOrb` | `stdio` | `string` | Standard streams |
| `FleetOrb` | `stepOwner` | `string` |  |
| `FleetApp` | `publishIndexes` | `boolean` | Publish store indexes |
| `FleetApp` | `validate` | `boolean` | Validate before upload |

### `std-deployment-registry`

the versioned deployments of named artifacts (an app, a package, a site). DEPLOY { artifact, activates, details } records the artifact's next deployment, numbered from 1 per artifact, with its details (the caller's own fields: a commit, a target, who published it); one that activates (it may serve) becomes the artifact's active deployment, one that does not (an export run elsewhere) is only kept in the history. The counter, the deployment row and the active pointer are written as one atomic batch, and two deploys racing for one number retry on the next one (up to the maxRetries knob). ROLLBACK { artifact, version } re-activates an earlier deployment that may serve; WITHDRAW { artifact } leaves nothing active and keeps the history; RESOLVE { artifact } answers the active deployment or that there is none; HISTORY { artifact } answers every deployment, oldest first. Denied or unavailable resolve/history reads answer RESOLVE_FAILED/HISTORY_FAILED with the original storage code and message; only genuine absence answers an empty success.

```clojure
uses DeploymentRegistry from "std/behaviors/std-deployment-registry"
```

Entity: `DeploymentRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DeploymentRegistrar` | `DEPLOY`, `DEPLOY_NEXT`, `COUNTER_LOADED`, `COUNTER_ABSENT`, `DEPLOY_ACTIVE_CHECK`, `DEPLOY_ACTIVE_LOADED`, `DEPLOY_ACTIVE_ABSENT`, `DEPLOY_WRITE`, `DEPLOY_WRITTEN`, `DEPLOY_NOT_WRITTEN`, `ROLLBACK`, `ROLLBACK_LOADED`, `ROLLBACK_ABSENT`, `ROLLBACK_ACTIVE_LOADED`, `ROLLBACK_ACTIVE_ABSENT`, `ROLLBACK_WRITTEN`, `ROLLBACK_NOT_WRITTEN`, `WITHDRAW`, `WITHDRAW_WRITTEN`, `WITHDRAW_NOT_WRITTEN`, `RESOLVE`, `RESOLVE_LOADED`, `RESOLVE_ABSENT`, `HISTORY`, `HISTORY_LOADED`, `HISTORY_UNREADABLE` | `DEPLOYED`, `DEPLOY_FAILED`, `ROLLED_BACK`, `ROLLBACK_FAILED`, `WITHDRAWN`, `WITHDRAW_FAILED`, `RESOLVED`, `HISTORY_ANSWERED`, `RESOLVE_FAILED`, `HISTORY_FAILED`, `DEPLOY_NEXT`, `DEPLOY_ACTIVE_CHECK`, `DEPLOY_WRITE`, `COUNTER_LOADED`, `COUNTER_ABSENT`, `DEPLOY_ACTIVE_LOADED`, `DEPLOY_ACTIVE_ABSENT`, `DEPLOY_WRITTEN`, `DEPLOY_NOT_WRITTEN`, `ROLLBACK_LOADED`, `ROLLBACK_ABSENT`, `ROLLBACK_ACTIVE_LOADED`, `ROLLBACK_ACTIVE_ABSENT`, `ROLLBACK_WRITTEN`, `ROLLBACK_NOT_WRITTEN`, `WITHDRAW_WRITTEN`, `WITHDRAW_NOT_WRITTEN`, `RESOLVE_LOADED`, `RESOLVE_ABSENT`, `HISTORY_LOADED`, `HISTORY_UNREADABLE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DeploymentRegistrar` | `maxRetries` | `number` | Retries after a lost race |
| `DeploymentRegistrar` | `maxRows` | `number` | Deployments per history |

### `std-disk-board`

what fills this machine's disk, from `orb disk` (std-orb-disk), which owns the measuring and the safety rule. Opening the board scans the whole disk once with `<orb> disk --top --json` (a few minutes; the folders of at least the scan's min size, as a tree) and shows the volume's used, free and total space, a breadcrumb from the scanned folder to the folder in view, and that folder's subfolders largest first with their size and share of it. Clicking a row opens its card: Open shows its subfolders (when the scan listed any), Look inside scans just that folder again with the folderMin knob (`<orb> disk --top <folder> --min <folderMin> --json`), and Delete asks `<orb> disk --delete <folder> --json` first: a folder the safety rule refuses (anything but a folder at least two levels inside the home folder or inside /tmp) shows why, and an allowed one opens a confirm with its size; confirming runs `<orb> disk --delete <folder> --yes --json`, drops the folder and its subfolders from the tree, takes its size off every folder above it, shows the volume as df read it after, and notifies the space freed. Scan whole disk scans again. One orb command runs at a time; an answer that cannot be read shows its text as the error. The trait that runs the commands runs on the server only.

```clojure
uses DiskBoard from "std/behaviors/std-disk-board"
```

Entity: `DiskBoardRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DbCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `DiskBoardView` | `VIEW_OPEN`, `SCAN_CLICKED`, `LOOK_CLICKED`, `VIEW_LOADING`, `VIEW_SHOW`, `VIEW_FAILED`, `ROW_PICKED`, `OPEN_CLICKED`, `CRUMB_PICKED`, `PICK_CLOSED`, `DELETE_CLICKED`, `VIEW_CHECK`, `CHECK_CLOSED`, `DELETE_CONFIRMED`, `VIEW_DELETED` | `DB_SCAN`, `DB_CHECK`, `DB_DELETE`, `SCAN_CLICKED`, `LOOK_CLICKED`, `OPEN_CLICKED`, `PICK_CLOSED`, `DELETE_CLICKED`, `DELETE_CONFIRMED`, `CHECK_CLOSED` |
| `DiskBoard` | `DB_SCAN_ASKED`, `DB_CHECK_ASKED`, `DB_DELETE_ASKED`, `DB_RAN`, `DB_RUN_FAILED` | `DB_VIEW_LOADING`, `DB_VIEW_SHOW`, `DB_VIEW_FAILED`, `DB_VIEW_CHECK`, `DB_VIEW_DELETED`, `DB_CLI_RUN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DbCli` | `binaryOutput` | `boolean` | Binary output |
| `DbCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `DbCli` | `cwd` | `string` | Working directory |
| `DbCli` | `env` | `Map<string,string>` | Environment |
| `DbCli` | `lines` | `boolean` | Line events |
| `DbCli` | `passEnv` | `[string]` | Host variables passed through |
| `DbCli` | `priority` | `string` | Scheduling priority |
| `DbCli` | `stdio` | `string` | Standard streams |
| `DbCli` | `stepOwner` | `string` |  |
| `DiskBoardView` | `bodyContent` | `node` | Body content tree |
| `DiskBoardView` | `folderMin` | `string` | Look inside min size |
| `DiskBoardView` | `title` | `string` | Title |

### `std-docker`

drives the real docker CLI through std-cli. BUILD, RUN, STOP, REMOVE, LOGS, STATUS and LIST each run one or two docker commands (std-cli pipes stdout and stderr, reads both to the end and waits for the exit), parse the --format '{{json .}}' output with json/parse into typed records, and answer BUILD_DONE, RUN_DONE, STOP_DONE, REMOVE_DONE, LOGS_DONE, STATUS_DONE or LIST_DONE. A non-zero exit answers DOCKER_FAILED with the stderr text. One call at a time: a call made while another runs answers DOCKER_FAILED code docker_busy. Needs the exec grant for docker The child runs with exactly the environment the env knob names; it should carry PATH (an empty one does not find a docker outside the host's default search path) and DOCKER_HOST when the daemon is not on the default socket.

```clojure
uses Docker from "std/behaviors/std-docker"
```

Entity: `DockerCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `DockerCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `DockerDriver` | `BUILD`, `RUN`, `STOP`, `REMOVE`, `LOGS`, `STATUS`, `LIST`, `DOCKER_EXEC`, `DOCKER_CLI_FAILED`, `DOCKER_HOST_FAILED`, `DOCKER_RAN`, `DOCKER_CLOCK`, `DOCKER_BUILD_ENDED` | `BUILD_DONE`, `RUN_DONE`, `STOP_DONE`, `REMOVE_DONE`, `LOGS_DONE`, `STATUS_DONE`, `LIST_DONE`, `DOCKER_FAILED`, `DOCKER_EXEC`, `DOCKER_CLOCK`, `DOCKER_BUILD_ENDED`, `DOCKER_HOST_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `DockerCli` | `binaryOutput` | `boolean` | Binary output |
| `DockerCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `DockerCli` | `cwd` | `string` | Working directory |
| `DockerCli` | `env` | `Map<string,string>` | Environment |
| `DockerCli` | `lines` | `boolean` | Line events |
| `DockerCli` | `passEnv` | `[string]` | Host variables passed through |
| `DockerCli` | `priority` | `string` | Scheduling priority |
| `DockerCli` | `stdio` | `string` | Standard streams |
| `DockerCli` | `stepOwner` | `string` |  |
| `DockerDriver` | `env` | `Map<string,string>` | Environment |

### `std-file-finder`

fuzzy file finding over a directory. FINDER_OPEN { root } lists the root once with ripgrep through std-cli (rg --files --hidden --glob !.git <root>, so .gitignore is honoured) and answers FINDER_READY { root, count } with the paths kept relative to the root. FINDER_QUERY { query } ranks every listed path whose lowercase text holds the query's characters in order (a subsequence; regex characters in the query are literal), and answers FINDER_RESULTS { query, paths }, best first, at most maxResults: a match inside the file name beats one that needs the directories, then the tighter match (its span in characters), then the shorter path, then path order. An empty query answers the paths in path order. FINDER_PICK { path } answers FILE_PICKED with the absolute path. FINDER_GREP { query } searches the files for the literal query (rg --vimgrep, smart case) and answers GREP_RESULTS { query, hits: [{ path, row, col, text }] } with paths relative to the root and zero-based rows and columns; an empty query answers no hits. A listing or grep that cannot run answers FINDER_FAILED { root, error }. FINDER_READY also carries every listed path. The ranking is declared and deterministic: no learned or guessed relevance.

```clojure
uses FileFinder from "std/behaviors/std-file-finder"
```

Entity: `FinderRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FinderCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `FileFinder` | `FINDER_OPEN`, `CLI_DONE`, `CLI_FAILED`, `FINDER_QUERY`, `FINDER_GREP`, `FINDER_PICK` | `FINDER_LIST`, `FINDER_READY`, `FINDER_RESULTS`, `GREP_RESULTS`, `FILE_PICKED`, `FINDER_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FinderCli` | `binaryOutput` | `boolean` | Binary output |
| `FinderCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `FinderCli` | `cwd` | `string` | Working directory |
| `FinderCli` | `env` | `Map<string,string>` | Environment |
| `FinderCli` | `lines` | `boolean` | Line events |
| `FinderCli` | `passEnv` | `[string]` | Host variables passed through |
| `FinderCli` | `priority` | `string` | Scheduling priority |
| `FinderCli` | `stdio` | `string` | Standard streams |
| `FinderCli` | `stepOwner` | `string` |  |
| `FileFinder` | `grepArgs` | `[string]` | Grep arguments |
| `FileFinder` | `listArgs` | `[string]` | Listing arguments |
| `FileFinder` | `maxResults` | `number` | Results shown |

### `std-firebase-deploy`

publishes compiled web clients to Firebase Hosting and store indexes to Firestore through the firebase CLI (std-cli-keyed, with the host's PATH and HOME passed through so the CLI finds its login), one row per app for each, so many apps publish at once. The project knob names the Firebase project. CLIENT_PUBLISH { app, site, dir } (the answer std-deploy-host's fleet waits for) asks `firebase hosting:sites:get <site>` and creates the site with `hosting:sites:create` only when that exits non-zero, writes <dir>/../firebase.hosting.json naming the site, dir (by its folder name, beside the file) as its public folder and a rewrite of every path to /index.html, runs `firebase deploy --only hosting:<site> --config <that file> --non-interactive` and answers CLIENT_PUBLISHED { app }, or CLIENT_PUBLISH_FAILED { app, error } naming the step (site, config, deploy) with the CLI's stderr. INDEXES_PUBLISH { app, database, file } writes <file>.firebase.json naming the database and the indexes file, runs `firebase deploy --only firestore:indexes --config <that file> --non-interactive` and answers INDEXES_PUBLISHED { app } or INDEXES_PUBLISH_FAILED { app, error }. A second publish of the same kind for an app in flight is refused with step busy. Every path and value is passed as an argument, never parsed by a shell; the files are written with printf through sh.

```clojure
uses FirebaseDeploy from "std/behaviors/std-firebase-deploy"
```

Entity: `FirebaseDeployRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FbCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `FbSh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `FirebaseDeploy` | `CLIENT_PUBLISH`, `INDEXES_PUBLISH`, `FD_HOSTING_DONE`, `FD_HOSTING_FAILED`, `FD_INDEXES_DONE`, `FD_INDEXES_FAILED` | `CLIENT_PUBLISHED`, `CLIENT_PUBLISH_FAILED`, `INDEXES_PUBLISHED`, `INDEXES_PUBLISH_FAILED`, `FD_HOSTING_START`, `FD_INDEXES_START` |
| `HostingPublish` | `HP_START`, `HP_FB_DONE`, `HP_FB_FAILED`, `HP_SH_DONE`, `HP_SH_FAILED` | `HP_DONE`, `HP_FAILED`, `HP_FB_RUN`, `HP_SH_RUN` |
| `IndexesPublish` | `IP_START`, `IP_SH_DONE`, `IP_SH_FAILED`, `IP_FB_DONE`, `IP_FB_FAILED` | `IP_DONE`, `IP_FAILED`, `IP_FB_RUN`, `IP_SH_RUN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FbCli` | `binaryOutput` | `boolean` | Binary output |
| `FbCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `FbCli` | `cwd` | `string` | Working directory |
| `FbCli` | `env` | `Map<string,string>` | Environment |
| `FbCli` | `lines` | `boolean` | Line events |
| `FbCli` | `passEnv` | `[string]` | Host variables passed through |
| `FbCli` | `priority` | `string` | Scheduling priority |
| `FbCli` | `stdio` | `string` | Standard streams |
| `FbCli` | `stepOwner` | `string` |  |
| `FbSh` | `binaryOutput` | `boolean` | Binary output |
| `FbSh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `FbSh` | `cwd` | `string` | Working directory |
| `FbSh` | `env` | `Map<string,string>` | Environment |
| `FbSh` | `lines` | `boolean` | Line events |
| `FbSh` | `passEnv` | `[string]` | Host variables passed through |
| `FbSh` | `priority` | `string` | Scheduling priority |
| `FbSh` | `stdio` | `string` | Standard streams |
| `FbSh` | `stepOwner` | `string` |  |
| `FirebaseDeploy` | `project` | `string` | Firebase project |
| `HostingPublish` | `hostingHeaders` | `string` | Hosting cache headers |

### `std-firebase-emulators`

starts the local Firebase emulator suite (Firestore on 127.0.0.1:8080) a development host stores rows against; sign-in is the development issuer (std-auth-issuer), never an emulator. EMULATORS_START reuses a suite already listening, refuses under NODE_ENV=production (emulators_production) and a project that does not start with demo- (emulators_not_demo). Otherwise it finds Java 21 (JAVA21_HOME, else the first of the usual install locations that has bin/java; emulators_no_java when none), writes firebase.json and open Firestore rules under ~/.almadar/emulator-data/, starts `firebase emulators:start` detached through std-daemon (so the suite outlives the program and every host on the machine reuses it; its data is exported there on exit and imported on the next start; the daemon waits for the Firestore port), then polls the port until it listens (emulators_timeout after 120 seconds). The answer is EMULATORS_READY { projectId, firestoreHost, authHost, reused }, or EMULATORS_FAILED { code, message }.

```clojure
uses FirebaseEmulators from "std/behaviors/std-firebase-emulators"
```

Entity: `EmulatorSuite` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `EmulatorDaemon` | `DAEMON_STOP`, `DAEMON_START`, `DAEMON_PROBE`, `DAEMON_PORT_UP`, `DAEMON_PORT_DOWN`, `DAEMON_SPAWN_NEXT`, `DAEMON_SPAWNED`, `DAEMON_SPAWN_FAILED`, `DAEMON_POLL`, `DAEMON_HOST_FAILED`, `DAEMON_KILLED` | `DAEMON_READY`, `DAEMON_FAILED`, `DAEMON_STOPPED`, `DAEMON_PROBE`, `DAEMON_POLL`, `DAEMON_SPAWN_NEXT`, `DAEMON_PORT_UP`, `DAEMON_PORT_DOWN`, `DAEMON_SPAWNED`, `DAEMON_SPAWN_FAILED`, `DAEMON_KILLED`, `DAEMON_HOST_FAILED` |
| `FirebaseEmulators` | `EMULATORS_START`, `EMULATORS_NODE_ENV`, `EMULATORS_PROBE`, `EMULATORS_FIRESTORE_UP`, `EMULATORS_FIRESTORE_DOWN`, `EMULATORS_PROBED`, `EMULATORS_JAVA_HOME`, `EMULATORS_JAVA_NEXT`, `EMULATORS_JAVA_CHECKED`, `EMULATORS_PATH`, `EMULATORS_DIR_READY`, `EMULATORS_CONFIG_WRITTEN`, `EMULATORS_RULES_WRITTEN`, `EMULATORS_EXPORT_CHECKED`, `EMULATORS_DAEMON_START`, `EMULATORS_DAEMON_READY`, `EMULATORS_DAEMON_FAILED`, `EMULATORS_POLL`, `EMULATORS_HOST_FAILED` | `EMULATORS_READY`, `EMULATORS_FAILED`, `EMULATORS_PROBE`, `EMULATORS_PROBED`, `EMULATORS_JAVA_NEXT`, `EMULATORS_POLL`, `EMULATORS_NODE_ENV`, `EMULATORS_FIRESTORE_UP`, `EMULATORS_FIRESTORE_DOWN`, `EMULATORS_JAVA_HOME`, `EMULATORS_JAVA_CHECKED`, `EMULATORS_PATH`, `EMULATORS_DIR_READY`, `EMULATORS_CONFIG_WRITTEN`, `EMULATORS_RULES_WRITTEN`, `EMULATORS_EXPORT_CHECKED`, `EMULATORS_DAEMON_START`, `EMULATORS_HOST_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `EmulatorDaemon` | `commands` | `[std-daemon::DaemonCommand]` | Commands |
| `EmulatorDaemon` | `cwd` | `string` | Working directory |
| `EmulatorDaemon` | `inheritEnv` | `[string]` | Host variables inherited |
| `EmulatorDaemon` | `pollMs` | `number` | Poll interval |
| `EmulatorDaemon` | `priority` | `string` | Scheduling priority |
| `EmulatorDaemon` | `readyHost` | `string` | Ready host |
| `EmulatorDaemon` | `readyPort` | `number` | Ready port |
| `EmulatorDaemon` | `readyTimeoutMs` | `number` | Ready timeout |
| `FirebaseEmulators` | `projectId` | `string` | Project |

### `std-fleet-board`

the fleet of central orbs at a glance: for the local box and, when its host is set, the remote box, each box's memory, cpu, load and disk as figures, its hosted apps (release, current or retired, memory held, live instances and cached entities, release disk, last use; a preview app links to its page), its processes by resident memory and its log files by level and day, read from each box's std-host-report hook (POST /api/hooks/fleet-report) by one std-http-client per box, together with the report's containers (state, health, restarts), the box's Postgres health (std-db-explore hook db-explore {op: health}: database sizes, connections used of max, long-running queries, top statements), its backup status (std-db-backup hook db-backup {op: status}: last day, phase, failures), its log shipping (std-log-ship hook log-ship {op: status}: last shipped time, last error) and the report round trip in ms, each part asked one call at a time (report, health, backup, ship) and a part that fails is named beside the box while the rest are still read; the remoteTls knob says whether the remote box is reached over TLS, shown as TLS verified; the boxes read one after another (local, then remote) because std-http-client carries one call per frame and every client of a composing program shares the HttpFlight frame, and whose credential knob puts the box's fleet key in the x-fleet-key header, so the program never holds it. Opening a log row reads that whole file through the same hook, asking again at once while the box answers 202 (reading), up to 30 times; a load while a read is in flight (younger than 30 seconds) is ignored, and a log asked for during a read is asked again when the read ends; the trait runs on the server only, so the browser never starts a call of its own on the clients' frame; FB_PREVIEW_ASKED { behavior, value } finds the behavior's file (behavior/resolve path) and runs `<orb> fleet preview <file> --name <name> --target local`, answering FB_PREVIEW_ANSWERED with the page from previewOrigin or the error, one deploy at a time; opening a local preview app row offers Stop preview, which runs `<orb> fleet stop <name>` (the orb ORB_BIN names, else orb on PATH) and reads the board again. A box that cannot be reached or refuses the key is named in the board's note and its figures are left out. Drawn by its own client view as a dashboard: per box a status line, figure cards (memory, cpu, running apps, each disk), an apps table (release, state Running/Idle/Loading/Draining, memory, instances, disk, last use), an Orb kernel card (the host program's own instances and held bytes), a processes table (each process the box measured, largest first: name, pid, resident memory, command, with the count and total) and a log files table, preceded by a status line (latency, TLS, last backup, log shipping), a containers table and a Postgres card (databases size, connections, long-running queries, top statements with the whole query), with a side panel for the picked app (its instances by trait with their sessions; Open and Stop preview for a local preview) or log file; the composer sends VIEW_OPEN when it brings the board into view. A compact summary view (FleetSummaryView, its own page /fleet-summary, linked from the board) draws one card per box (status dot, latency, TLS, memory, cpu, worst disk, containers running of total, Postgres connections, last backup day, last log shipped time, and any errors in one line), reads the boxes when it renders and has a Refresh button; the launchpad Home embeds it.

```clojure
uses FleetBoard from "std/behaviors/std-fleet-board"
```

Entity: `FleetBoardRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FbLocalHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `FbLocalHttp` | `HC_CLOSED`, `FB_LOCAL_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `FB_LOCAL_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `FB_LOCAL_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `FbRemoteHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `FbRemoteHttp` | `HC_CLOSED`, `FB_REMOTE_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `FB_REMOTE_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `FB_REMOTE_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `FbCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `FleetBoardView` | `VIEW_OPEN`, `REFRESH_CLICKED`, `VIEW_LOADING`, `VIEW_SHOW`, `APP_PICKED`, `LOG_PICKED`, `VIEW_LOG`, `PICK_CLOSED`, `STOP_CLICKED` | `FB_LOAD`, `FB_LOG_OPEN`, `FB_STOP`, `FB_CONTAINER_OPENED`, `FB_STATEMENT_OPENED`, `FB_PROCESS_OPENED`, `FB_TRAIT_OPENED`, `REFRESH_CLICKED`, `PICK_CLOSED`, `STOP_CLICKED` |
| `FleetSummaryView` | `REFRESH_CLICKED`, `VIEW_LOADING`, `VIEW_SHOW` | `FB_LOAD`, `REFRESH_CLICKED` |
| `FleetBoard` | `FB_LOAD`, `FB_READ`, `FB_REPORTED`, `FB_UNREACHED`, `FB_NEXT_PART`, `FB_PART`, `FB_PART_UNREACHED`, `FB_NEXT_BOX`, `FB_SHOW`, `FB_LOG_OPENED`, `FB_LOG_ASK`, `FB_LOG_REPLIED`, `FB_LOG_UNREACHED`, `FB_STOP_ASKED`, `FB_PREVIEW_ASKED`, `FB_PREVIEW_PATH`, `FB_PREVIEW_UNRESOLVED`, `FB_STOPPED`, `FB_STOP_FAILED` | `FB_VIEW_LOADING`, `FB_VIEW_SHOW`, `FB_VIEW_LOG`, `FB_LOCAL_SEND`, `FB_REMOTE_SEND`, `FB_CLI_RUN`, `FB_READ`, `FB_NEXT_BOX`, `FB_NEXT_PART`, `FB_SHOW`, `FB_LOG_ASK`, `FB_PREVIEW_ANSWERED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FbLocalHttp` | `alpn` | `[string]` | ALPN |
| `FbLocalHttp` | `bodyMethods` | `[string]` | Body methods |
| `FbLocalHttp` | `chunkSizePattern` | `string` | Chunk size |
| `FbLocalHttp` | `credential` | `secret` | Credential |
| `FbLocalHttp` | `credentialEncode` | `string` | Credential encode |
| `FbLocalHttp` | `credentialHeader` | `string` | Credential header |
| `FbLocalHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `FbLocalHttp` | `credentialIn` | `string` | Credential placement |
| `FbLocalHttp` | `credentialName` | `string` | Credential name |
| `FbLocalHttp` | `credentialOptional` | `boolean` | Credential optional |
| `FbLocalHttp` | `credentialPrefix` | `string` | Credential prefix |
| `FbLocalHttp` | `credentialScope` | `string` | Credential scope |
| `FbLocalHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `FbLocalHttp` | `framingHeaders` | `[string]` | Framing headers |
| `FbLocalHttp` | `hexDigits` | `string` | Hex digits |
| `FbLocalHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `FbLocalHttp` | `keepAlive` | `boolean` | Keep the connection |
| `FbLocalHttp` | `lengthPattern` | `string` | Content length |
| `FbLocalHttp` | `maxBody` | `number` | Largest body |
| `FbLocalHttp` | `maxHead` | `number` | Largest head |
| `FbLocalHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `FbLocalHttp` | `pool` | `string` | Connection pool |
| `FbLocalHttp` | `poolUses` | `number` | Calls per pooled socket |
| `FbLocalHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `FbLocalHttp` | `recvBytes` | `number` | Read size |
| `FbLocalHttp` | `serverName` | `string` | Server name |
| `FbLocalHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `FbLocalHttp` | `statusLinePattern` | `string` | Status line |
| `FbLocalHttp` | `stepOwner` | `string` |  |
| `FbLocalHttp` | `streams` | `[string]` | Streams |
| `FbLocalHttp` | `targetPattern` | `string` | Target |
| `FbLocalHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `FbLocalHttp` | `tokenPattern` | `string` | Token |
| `FbLocalHttp` | `valuePattern` | `string` | Header value |
| `FbRemoteHttp` | `alpn` | `[string]` | ALPN |
| `FbRemoteHttp` | `bodyMethods` | `[string]` | Body methods |
| `FbRemoteHttp` | `chunkSizePattern` | `string` | Chunk size |
| `FbRemoteHttp` | `credential` | `secret` | Credential |
| `FbRemoteHttp` | `credentialEncode` | `string` | Credential encode |
| `FbRemoteHttp` | `credentialHeader` | `string` | Credential header |
| `FbRemoteHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `FbRemoteHttp` | `credentialIn` | `string` | Credential placement |
| `FbRemoteHttp` | `credentialName` | `string` | Credential name |
| `FbRemoteHttp` | `credentialOptional` | `boolean` | Credential optional |
| `FbRemoteHttp` | `credentialPrefix` | `string` | Credential prefix |
| `FbRemoteHttp` | `credentialScope` | `string` | Credential scope |
| `FbRemoteHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `FbRemoteHttp` | `framingHeaders` | `[string]` | Framing headers |
| `FbRemoteHttp` | `hexDigits` | `string` | Hex digits |
| `FbRemoteHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `FbRemoteHttp` | `keepAlive` | `boolean` | Keep the connection |
| `FbRemoteHttp` | `lengthPattern` | `string` | Content length |
| `FbRemoteHttp` | `maxBody` | `number` | Largest body |
| `FbRemoteHttp` | `maxHead` | `number` | Largest head |
| `FbRemoteHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `FbRemoteHttp` | `pool` | `string` | Connection pool |
| `FbRemoteHttp` | `poolUses` | `number` | Calls per pooled socket |
| `FbRemoteHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `FbRemoteHttp` | `recvBytes` | `number` | Read size |
| `FbRemoteHttp` | `serverName` | `string` | Server name |
| `FbRemoteHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `FbRemoteHttp` | `statusLinePattern` | `string` | Status line |
| `FbRemoteHttp` | `stepOwner` | `string` |  |
| `FbRemoteHttp` | `streams` | `[string]` | Streams |
| `FbRemoteHttp` | `targetPattern` | `string` | Target |
| `FbRemoteHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `FbRemoteHttp` | `tokenPattern` | `string` | Token |
| `FbRemoteHttp` | `valuePattern` | `string` | Header value |
| `FbCli` | `binaryOutput` | `boolean` | Binary output |
| `FbCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `FbCli` | `cwd` | `string` | Working directory |
| `FbCli` | `env` | `Map<string,string>` | Environment |
| `FbCli` | `lines` | `boolean` | Line events |
| `FbCli` | `passEnv` | `[string]` | Host variables passed through |
| `FbCli` | `priority` | `string` | Scheduling priority |
| `FbCli` | `stdio` | `string` | Standard streams |
| `FbCli` | `stepOwner` | `string` |  |
| `FleetBoardView` | `bodyContent` | `node` | Body content tree |
| `FleetBoardView` | `containerOpenEvent` | `event` | On container click |
| `FleetBoardView` | `processOpenEvent` | `event` | On process click |
| `FleetBoardView` | `statementOpenEvent` | `event` | On statement click |
| `FleetBoardView` | `title` | `string` | Title |
| `FleetBoardView` | `traitOpenEvent` | `event` | On trait click |
| `FleetSummaryView` | `bodyContent` | `node` | Body content tree |
| `FleetSummaryView` | `title` | `string` | Title |
| `FleetBoard` | `localLabel` | `string` | Local box label |
| `FleetBoard` | `previewOrigin` | `string` | Preview page |
| `FleetBoard` | `previewPrefix` | `string` | Preview app prefix |
| `FleetBoard` | `remote` | `boolean` | Read the remote box |
| `FleetBoard` | `remoteLabel` | `string` | Remote box label |
| `FleetBoard` | `remoteTls` | `boolean` | Remote box over TLS |

### `std-fleet-cli`

a deploy command over std-deploy-host fleets: `orb <command> deploy [--target <name>] [--only <app>[,<app>…]] [--runtime]`, and `orb <command> db seed|reset --app <app> [--target <name>]`, which seeds an app's Postgres database from its declared mock data with orb store seed on the target (reset backs it up, drops it and creates it again first). The apps knob lists every app the command deploys ({ name, program, site, clientBuild, clientDir, staticDir, dataDir, env, firestoreDatabase, database, clientOrigin, auth, origins, secrets }; a prebuilt site has no program and names clientBuild (a sh -c command run from the working directory, the shell origin as $1 and its client origin as $2) and clientDir (its output, web-client/ and web-shell/), published to disk under its clientOrigin with no server release; database names a Postgres database and role ensured on the server before the release goes live, clientOrigin the origin its web client is compiled against instead of <apiOrigin>/apps/<name>, auth { issuer, googleClientId } the auth the client is published with; an app's secrets map env names to files under secretDir, read at deploy time and laid into that app's env only, so its app.env holds them and no program does, std-deploy-host's FleetAppSpec), and the targets knob the places it deploys to ({ name, env, indexes, stackEnv }): a target's env is laid over each app's env (a target name wins), and a target with indexes false deploys no store indexes (an emulator needs none). FLEET_CALLED { rawBody } (the cli hook, `{ argv, cwd }`) parses the words with std-args; a first word other than deploy, an unknown flag, an unknown target or an --only name the apps knob does not list answers the usage or the error (status 400). Otherwise it emits FLEET_DEPLOY { target, apps, only } once, which the composer routes to the std-deploy-host of that target as DEPLOY_FLEET, and answers when that host's FLEET_DONE arrives: one line per app (`ok <app> release <n>` or `failed <app>: <step error>; …`), status 200 when every app is ok, else 500. With --runtime the target's runtime record ({ steps, context, stack }) is built first: FLEET_RUNTIME_BUILD runs its steps as sh -c through std-step-runner (the first step prints the image tag), FLEET_RUNTIME_DEPLOY then starts that image on the target (std-deploy-host DEPLOY_RUNTIME from context, stack and env: CORS_ORIGIN, every app's origins in apps order without duplicates joined with a comma, under the target's stackEnv, which wins on a shared key), and the apps deploy only once FLEET_RUNTIME_UP arrives; a failed step or a runtime that did not come up answers status 500 and deploys no app. A target's secrets ({ NAME: file }) are read from secretDir under HOME after the build and written with the stack env (a file that cannot be read fails the runtime, status 500); no secret is kept in the manifest. A target without a runtime record refuses --runtime (400). A target that names releasesDir (a folder under the directory the command runs in, written relative to it, holding apps/<app>/current/app.orb) has its live releases checked first: once the runtime is built, the kernel checks every app's current release under releasesDir (every folder of <releasesDir>/apps, so previews and -next/-qa copies too) against the grants of the new runtime's host program (<runtime context>/central/app.orb), the check program/open makes (program/read guestPaths), and a runtime whose opener does not grant an env, net or fs entry a release declares answers status 400 naming each such app and its entries, deploying nothing; a folder with no current release is skipped, a releasesDir with no apps folder checks nothing, and a release that is there but does not read, or an apps folder that cannot be listed, fails the runtime (500); --force deploys without the check. The target defaults to the defaultTarget knob. Two more words run previews on a target whose record declares preview ({ orb, stage, origin, server, env, stopSteps }): `preview <file> [--name <name>] [--app <app>]` names the preview (--name, else the file name before its first dot; lower-case letters, digits and dashes, else 400), resolves the file and, when an orbital of it declares an http page, deploys the file itself (so the deploy resolves and compiles it with its lazy behaviors, as any app); otherwise runs `<orb> compose --app-name preview-<name> --resolve <file> <server> -o <stage>/preview-<name>.orb` (an atom is wrapped into an app with the preview record's server program, a std-http-server whose originFromEnv gives the web client its API origin; file and name reach the shell only as arguments) and deploys that program; either way as the app preview-<name> with its web client on the hosting site of the same name. With --app <app> the preview takes that fleet app as placed on the target (its env, secrets, database, auth and static folder, laid out exactly as a deploy of it would be, the auth naming that app as the issuer client its web client signs in as), then the preview record's env, so a program that names its own Postgres store reaches that app's data and signs in on its issuer, and no Firestore database is named; an --app the apps knob does not list is refused (400). Without --app it takes the env of the target, then of the preview record, then FIRESTORE_DATABASE_ID preview-<name> (each preview its own database). A preview reads its app's secrets as a deploy does before it deploys, and answers the deploy lines plus `preview <origin with {name} replaced>`; `stop <name>` runs the preview record's stopSteps as sh -c with preview-<name> as $1 and answers `stopped preview-<name>`. A target with no preview record refuses both (400). One call at a time: a call while one runs answers status 409.

```clojure
uses FleetCli from "std/behaviors/std-fleet-cli"
```

Entity: `FleetCliRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FleetArgs` | `ARGS_PARSE` | `ARGS_PARSED` |
| `FleetEnv` | `ENV_TEXT_PARSE` | `ENV_TEXT_PARSED`, `ENV_TEXT_REFUSED` |
| `FleetCli` | `FLEET_CALLED`, `FLEET_ARGS_DONE`, `FLEET_DB_DONE`, `FLEET_DEPLOY_GO`, `FLEET_HOST_READ`, `FLEET_HOST_UNREAD`, `FLEET_PREVIEW_READ`, `FLEET_PREVIEW_UNREAD`, `FLEET_RUNTIME_BUILT`, `FLEET_RELEASES_LISTED`, `FLEET_RELEASE_NEXT`, `FLEET_RELEASE_ENV_READ`, `FLEET_RELEASE_ENV_UNREAD`, `FLEET_RELEASE_ENV_PARSED`, `FLEET_RELEASE_ENV_REFUSED`, `FLEET_RELEASES_UNLISTED`, `FLEET_OPENER_READ`, `FLEET_OPENER_UNREAD`, `FLEET_SECRET_NEXT`, `FLEET_SECRET_READ`, `FLEET_SECRET_UNREAD`, `FLEET_APP_SECRETS_START`, `FLEET_APP_SECRET_NEXT`, `FLEET_APP_SECRET_READ`, `FLEET_APP_SECRET_UNREAD`, `FLEET_RUNTIME_BUILD_FAILED`, `FLEET_RUNTIME_UP`, `FLEET_RUNTIME_DOWN`, `FLEET_RESULTS` | `FLEET_ANSWERED`, `ENV_TEXT_PARSE`, `FLEET_ARGS_PARSE`, `FLEET_RUNTIME_BUILD`, `FLEET_DEPLOY_GO`, `FLEET_APP_SECRETS_START`, `FLEET_APP_SECRET_NEXT`, `FLEET_RELEASE_NEXT`, `FLEET_SECRET_NEXT`, `FLEET_RUNTIME_DEPLOY`, `FLEET_DB`, `FLEET_DEPLOY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `FleetCli` | `apps` | `[FleetCliApp]` | Apps |
| `FleetCli` | `defaultTarget` | `string` | Default target |
| `FleetCli` | `secretDir` | `string` | Secrets folder |
| `FleetCli` | `targets` | `[FleetCliTarget]` | Targets |

### `std-gcloud-token`

makes sure the host credential store holds a Google access token for the REST reads of the Google Cloud boards. GCLOUD_TOKEN_ENSURE asks credential-status whether the token credential is held (the store renews an expired one on its own from its refresh token); when it is, GCLOUD_TOKEN_READY answers. When it is not, a refresh_token credential-connect makes the token from gcloud's Application Default Credentials, held as three credentials the store keeps: the OAuth client id, the client secret and the refresh token (the client_id, client_secret and refresh_token of ~/.config/gcloud/application_default_credentials.json). The program never holds a value; a credential the store lacks is named in the answer. GCLOUD_TOKEN_MISSING { message } answers when the token cannot be made: not configured (the store holds no such credential, or no credential store can connect) or failed (Google refused or could not be reached).

```clojure
uses GcloudToken from "std/behaviors/std-gcloud-token"
```

Entity: `GcloudTokenRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GcloudToken` | `GCLOUD_TOKEN_ENSURE`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` | `GCLOUD_TOKEN_READY`, `GCLOUD_TOKEN_MISSING`, `GCLOUD_TOKEN_PROBED`, `GCLOUD_TOKEN_PROBE_FAILED`, `GCLOUD_TOKEN_CONNECTED`, `GCLOUD_TOKEN_CONNECT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GcloudToken` | `clientId` | `secret` | OAuth client id credential |
| `GcloudToken` | `clientSecret` | `secret` | OAuth client secret credential |
| `GcloudToken` | `refreshToken` | `secret` | Refresh token credential |
| `GcloudToken` | `token` | `secret` | Access token credential |
| `GcloudToken` | `tokenUrl` | `url` | Token endpoint |

### `std-git`

runs one git step in a repository directory through std-cli (command git; every call is git -C <cwd> ..., run through std-step-runner with LC_ALL=C and GIT_TERMINAL_PROMPT=0 so a missing credential fails instead of prompting, and the host's PATH, HOME and SSH_AUTH_SOCK passed through). GIT_STEP { requestId, cwd, op, args } runs one named op: fetch [remote], status (porcelain), branch (the current branch, blank when detached), head (rev-parse HEAD), ahead [upstream] and behind [upstream] (commit counts against the upstream ref), add [paths] (all when none), commit [message] (--no-verify), tag [name, message?] (annotated with message when given), tagNote [name] (tag -l --format='%(objecttype) %(contents)': `tag <message>` for an annotated tag, `commit <message>` for a lightweight one, empty when absent), tagDelete [name], remoteTag [remote, name] (ls-remote of one tag; empty stdout means absent), deleteRemoteTag [remote, name], pushBranch [remote, branch] (HEAD:<branch>), pushTag [remote, name], submoduleStatus [recursive] (git submodule status, with --recursive when the first argument is recursive), staged (ls-files -s: every index entry with its mode, blob hash, stage and path), worktreeChanges (ls-files -t -m -d -o --exclude-standard: modified (C), removed (R) and untracked but not ignored (?) files, each tagged), hashPaths [paths...] (hash-object --stdin-paths: the blob hash of each path's working-tree content, one line per path in order; at least one path), blame [path, contents?] (blame --porcelain of the path; with contents, of that text read from stdin, so unsaved lines answer as not committed), diffNames [from, to] (diff --name-only; diffRaw [from, to] (diff --raw --no-abbrev --no-renames: one row per changed path with both modes and both object ids, so a caller sees which paths are submodule pins and the commits they moved between); the working tree against HEAD when none) and revCount [from, to, paths...] (rev-list --count from..to, to defaulting to HEAD, optionally limited to paths). The authorName and authorEmail knobs, when set, add -c user.name=... and -c user.email=... to every call. GIT_DONE answers { requestId, op, exitCode, stdout, stderr } when git exited 0; ahead, behind and tagDelete also answer GIT_DONE on a non-zero exit, because the caller treats a missing upstream or tag as zero. Any other non-zero exit answers GIT_FAILED { requestId, op, code, stderr } with a code read from git's own message: git_auth (authentication failed, no credential, permission denied, 403), git_tag_exists (already exists), git_behind_remote (non-fast-forward, fetch first, rejected), git_locked (an index.lock held), git_nothing_to_commit, else git_failed. git_spawn_failed is a run that could not be made, git_unknown_op an op outside the list, git_busy a step asked for while one is in flight.

```clojure
uses Git from "std/behaviors/std-git"
```

Entity: `GitRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GitCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `GitSteps` | `STEPS_RUN`, `STEP_NEXT`, `STEP_EXEC`, `STEP_RAN`, `STEP_CLI_FAILED` | `STEPS_DONE`, `STEPS_FAILED`, `STEP_NEXT`, `STEP_EXEC`, `STEP_CLI_RUN` |
| `GitStepRunner` | `GIT_STEP`, `GIT_STEPS_DONE`, `GIT_STEPS_FAILED` | `GIT_DONE`, `GIT_FAILED`, `GIT_STEPS_RUN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GitCli` | `binaryOutput` | `boolean` | Binary output |
| `GitCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `GitCli` | `cwd` | `string` | Working directory |
| `GitCli` | `env` | `Map<string,string>` | Environment |
| `GitCli` | `lines` | `boolean` | Line events |
| `GitCli` | `passEnv` | `[string]` | Host variables passed through |
| `GitCli` | `priority` | `string` | Scheduling priority |
| `GitCli` | `stdio` | `string` | Standard streams |
| `GitCli` | `stepOwner` | `string` |  |
| `GitStepRunner` | `authorEmail` | `string` | Commit author email |
| `GitStepRunner` | `authorName` | `string` | Commit author name |

### `std-host-report`

what a central host reports about itself to its operator, sampled on an interval and answered at once over the inbound hook fleet-report (POST /api/hooks/fleet-report), which verifies the x-fleet-key header against the ORB_FLEET_KEY credential (an unset credential answers 401 and runs nothing, EXEC-INBOUND-1). Each sample takes the machine's memory, cpu, load and uptime through the composed std-system-stats, then os/disk-usage of every path the diskPaths knob lists, then, when the dockerHost knob is not empty, the containers through the read-only Docker API proxy at dockerHost:dockerPort (only GET: /containers/json?all=1, then /containers/<Id>/json for each), kept as { name, image, state, status, health, restarts, startedAt } (health is empty when the container has no healthcheck; an empty dockerHost reads none and containers is []; a reply that fails or is not 200 is named in problems as containers: <reason> and the sample goes on), then os/process-list for every process the host lets this program see, keeping each one it measures as { pid, name, command, rssBytes } in descending resident memory (inside a container that is the container's own processes, the orb among them; the machine figures stay host-wide), then reads this program's own kernel with program/inputs { stats: true } as host { heldBytes, instances, cachedEntities, traits } (a refusal named in problems), then asks the composer for the hosted apps (APPS_LIST { key }, which std-program-host's ProgramApps answers as APPS_LISTED { key, apps }), reads each open guest's held bytes with program/inputs { stats: true, guest } (EXEC-COST-2, rows + frames + guests + arenas) its live trait instances and cached entity rows (instances, cachedEntities) and the instances of each trait that holds one (traits: { trait, instances, sessions, entities, states: [{ state, instances }] }, most instances first), then globs <appsDir>/*/releases/*/* and <logDir>/*/*.jsonl and stats each file: a release file's size counts toward its app's diskBytes (every release of the app), an app deployed there but not loaded is listed too (loaded false, its highest release, no guest or memory), and a log file is one row { level, day, bytes } (the layout the orb's log file writer keeps: <logDir>/<level>/<YYYY-MM-DD>.jsonl). An app the program host holds down after repeated crashes is named in problems (<app>: down after repeated crashes) and listed with loaded false. A read the host refuses is named in problems (what: why) and the rest of the sample is still taken; the previous sample's values stay until a new one replaces them. The hook's body is {} for the report or { log: { level, day } } for one log file: the report answers 200 with { sampledAt, machine, disks, processes, containers, host, apps, logs, problems } as JSON; a log file already read since its size last changed answers 200 { level, day, bytes, text } with the whole file, one not yet read answers 202 { pending: true } and is read now, so the caller asks again; a log the last sample does not list answers 404; an unverified request answers 401. An ask whose body says { turns: true } is answered with turns, steps and tables (program/inputs { turns } of this kernel) and appTurns (the same three for each loaded app's guest), read at that moment: what each owner's dispatch turns have cost (EXEC-CONC-10) and how many entries each kernel table holds. Subject-agnostic: it knows nothing of which apps or what box.

```clojure
uses HostReport from "std/behaviors/std-host-report"
```

Entity: `HostReportRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HostReportMeter` | `STATS_START`, `STATS_STOP`, `STATS_WATCHED`, `STATS_WATCH`, `STATS_WATCH_CHECK`, `STATS_SAMPLE`, `STATS_MEMORY`, `STATS_MEMORY_FAILED`, `STATS_CPU`, `STATS_CPU_FAILED`, `STATS_LOAD`, `STATS_LOAD_FAILED`, `STATS_UPTIME`, `STATS_UPTIME_FAILED`, `STATS_PROCESSES`, `STATS_PROCESSES_READ`, `STATS_PROCESSES_FAILED`, `STATS_FINISH` | `STATS_READ`, `STATS_FAILED`, `STATS_SAMPLE`, `STATS_WATCH_CHECK`, `STATS_PROCESSES`, `STATS_FINISH`, `STATS_PROCESS_SAMPLE`, `STATS_MEMORY`, `STATS_MEMORY_FAILED`, `STATS_CPU`, `STATS_CPU_FAILED`, `STATS_LOAD`, `STATS_LOAD_FAILED`, `STATS_UPTIME`, `STATS_UPTIME_FAILED` |
| `HrDockerHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `HrDockerHttp` | `HC_CLOSED`, `HR_DOCKER_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HR_DOCKER_REPLIED`, `HTTP_STREAM_EVENT`, `HR_DOCKER_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `HostReport` | `STATS_READ`, `HOST_DISK_NEXT`, `HOST_DOCKER_REPLIED`, `HOST_DOCKER_FAILED`, `HOST_DOCKER_NEXT`, `HOST_DOCKER_DONE`, `HOST_PROCESSES_LISTED`, `HOST_PROCESSES_REFUSED`, `HOST_SELF_READ`, `HOST_SELF_FAILED`, `HOST_DISK_READ`, `HOST_DISK_FAILED`, `APPS_LISTED`, `HOST_HELD_NEXT`, `HOST_HELD_READ`, `HOST_HELD_FAILED`, `HOST_RELEASES_GLOBBED`, `HOST_RELEASES_UNGLOBBED`, `HOST_LOGS_GLOB`, `HOST_LOGS_GLOBBED`, `HOST_LOGS_UNGLOBBED`, `HOST_STAT_NEXT`, `HOST_STAT_READ`, `HOST_STAT_FAILED`, `REPORT_ASKED`, `REPORT_HOST_TURNS`, `REPORT_HOST_TURNS_FAILED`, `REPORT_TURNS_NEXT`, `REPORT_APP_TURNS`, `REPORT_APP_TURNS_FAILED`, `HOST_LOG_READ`, `HOST_LOG_UNREAD` | `HOST_REPORT_START`, `HOST_REPORT_WATCHED`, `APPS_LIST`, `REPORT_ANSWERED`, `HOST_DISK_NEXT`, `HOST_HELD_NEXT`, `REPORT_TURNS_NEXT`, `HOST_LOGS_GLOB`, `HOST_STAT_NEXT`, `HR_DOCKER_SEND`, `HOST_DOCKER_NEXT`, `HOST_DOCKER_DONE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HostReportMeter` | `intervalMs` | `number` | Sample interval |
| `HostReportMeter` | `stepOwner` | `string` |  |
| `HostReportMeter` | `watchTimeoutMs` | `number` | Watch timeout |
| `HrDockerHttp` | `alpn` | `[string]` | ALPN |
| `HrDockerHttp` | `bodyMethods` | `[string]` | Body methods |
| `HrDockerHttp` | `chunkSizePattern` | `string` | Chunk size |
| `HrDockerHttp` | `credential` | `secret` | Credential |
| `HrDockerHttp` | `credentialEncode` | `string` | Credential encode |
| `HrDockerHttp` | `credentialHeader` | `string` | Credential header |
| `HrDockerHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `HrDockerHttp` | `credentialIn` | `string` | Credential placement |
| `HrDockerHttp` | `credentialName` | `string` | Credential name |
| `HrDockerHttp` | `credentialOptional` | `boolean` | Credential optional |
| `HrDockerHttp` | `credentialPrefix` | `string` | Credential prefix |
| `HrDockerHttp` | `credentialScope` | `string` | Credential scope |
| `HrDockerHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `HrDockerHttp` | `framingHeaders` | `[string]` | Framing headers |
| `HrDockerHttp` | `hexDigits` | `string` | Hex digits |
| `HrDockerHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `HrDockerHttp` | `keepAlive` | `boolean` | Keep the connection |
| `HrDockerHttp` | `lengthPattern` | `string` | Content length |
| `HrDockerHttp` | `maxBody` | `number` | Largest body |
| `HrDockerHttp` | `maxHead` | `number` | Largest head |
| `HrDockerHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `HrDockerHttp` | `pool` | `string` | Connection pool |
| `HrDockerHttp` | `poolUses` | `number` | Calls per pooled socket |
| `HrDockerHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `HrDockerHttp` | `recvBytes` | `number` | Read size |
| `HrDockerHttp` | `serverName` | `string` | Server name |
| `HrDockerHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `HrDockerHttp` | `statusLinePattern` | `string` | Status line |
| `HrDockerHttp` | `stepOwner` | `string` |  |
| `HrDockerHttp` | `streams` | `[string]` | Streams |
| `HrDockerHttp` | `targetPattern` | `string` | Target |
| `HrDockerHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `HrDockerHttp` | `tokenPattern` | `string` | Token |
| `HrDockerHttp` | `valuePattern` | `string` | Header value |
| `HostReport` | `appsDir` | `string` | Apps folder |
| `HostReport` | `diskPaths` | `[string]` | Disk paths |
| `HostReport` | `dockerHost` | `string` | Docker API host |
| `HostReport` | `dockerPort` | `number` | Docker API port |
| `HostReport` | `logDir` | `string` | Log folder |

### `std-infra-projection`

projects a program onto cloud infrastructure. INFRA_PROJECT hands it a resolved program (the .orb JSON `orb resolve` prints) with the credentials each external service declares; it counts the program's orbitals, traits, pages, transitions, entities by persistence, effects by kind, ticks, cross-orbital events and external services, weights them into a complexity score whose tier (1 single instance, 2 multi-instance with a Redis event bus, 3 distributed with Postgres) sizes the infrastructure, and answers INFRA_PROJECTED once with the Terraform main and variables text (GCP; another provider answers a placeholder), the resources, the score and its breakdown, the tier and a monthly cost estimate per resource. A tier, database or instance-count override replaces the computed choice. Nothing is deployed and nothing is written; INFRA_PROJECT_FAILED answers a program that is not JSON.

```clojure
uses InfraProjection from "std/behaviors/std-infra-projection"
```

Entity: `InfraProjection` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `InfraProjector` | `INFRA_PROJECT`, `INFRA_ANALYZED` | `INFRA_PROJECTED`, `INFRA_PROJECT_FAILED`, `INFRA_ANALYZED` |

### `std-llm-spend-board`

what LLM providers cost: the OpenRouter key's usage and limit, the DeepSeek and Moonshot (Kimi) account balances, the spend those balances show between the first and latest kept snapshot, and the token usage a kernel server's dispatch trace reports (its usageEvent emits, as std-llm reports them), priced from LlmPrice rows (listed by provider, then model). LLM_SPEND_LOAD answers LLM_SPEND from the cache within cacheTtlMs; LLM_SPEND_REFRESH reads afresh; a load during a read is answered by that read. A provider whose key credential is not configured is absent; one that refuses or cannot be reached is unavailable with the reason. Each DeepSeek and Moonshot balance read keeps a LlmBalanceSnapshot row (the newest snapshotsKept per provider). The usage read needs traceOrigin (a program lists it in its egress; a loopback origin must be an IP literal); without one the usage says so. LLM_PRICE_SET sets a model's price per 1K prompt and completion tokens.

```clojure
uses LlmSpendBoard from "std/behaviors/std-llm-spend-board"
```

Entity: `LlmSpendBoard` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LsOrHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LsOrHttp` | `HC_CLOSED`, `LS_OR_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `LS_OR_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `LS_OR_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LsDsHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LsDsHttp` | `HC_CLOSED`, `LS_DS_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `LS_DS_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `LS_DS_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LsKmHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LsKmHttp` | `HC_CLOSED`, `LS_KM_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `LS_KM_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `LS_KM_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LsTraceHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LsTraceHttp` | `HC_CLOSED`, `LS_TRACE_HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `LS_TRACE_HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `LS_TRACE_HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LsTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `LlmSpendView` | `BOARD_OPEN`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `BOARD_LOADING`, `BOARD_SHOW`, `BOARD_FAILED`, `BOARD_DETAIL`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED`, `ROW_ACTION_CLICKED` | `BOARD_LOAD`, `BOARD_REFRESH`, `BOARD_ROW_OPENED`, `BOARD_ROW_ACTION`, `ROW_ACTION_CLICKED`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED` |
| `LlmSpend` | `LS_SHOW`, `LS_ROW_OPENED`, `LLM_SPEND_LOAD`, `LLM_SPEND_REFRESH`, `LLM_PRICE_SET`, `LS_PRICE_SAVED`, `LS_PRICE_NOT_SAVED`, `LS_OR_REPLIED`, `LS_OR_FAILED`, `LS_DS_REPLIED`, `LS_DS_FAILED`, `LS_KM_REPLIED`, `LS_KM_FAILED`, `LS_SNAPSHOT_SAVED`, `LS_SNAPSHOT_NOT_SAVED`, `LS_SNAPSHOTS_LOADED`, `LS_SNAPSHOTS_UNREADABLE`, `LS_TRIM_FAILED`, `LS_SPEND_DONE`, `LS_PRICES`, `LS_PRICES_LOADED`, `LS_PRICES_UNREADABLE`, `LS_TRACE`, `LS_TRACE_REPLIED`, `LS_TRACE_FAILED` | `LLM_SPEND`, `LLM_PRICE_SAVED`, `LLM_PRICE_SAVE_FAILED`, `LS_BOARD_LOADING`, `LS_BOARD_SHOW`, `LS_BOARD_DETAIL`, `LS_SHOW`, `LS_PRICES`, `LS_TRACE`, `LS_SPEND_DONE`, `LS_OR_SEND`, `LS_DS_SEND`, `LS_KM_SEND`, `LS_TRACE_SEND`, `LS_SNAPSHOT_SAVED`, `LS_SNAPSHOT_NOT_SAVED`, `LS_SNAPSHOTS_LOADED`, `LS_SNAPSHOTS_UNREADABLE`, `LS_PRICES_LOADED`, `LS_PRICES_UNREADABLE`, `LS_TRIM_FAILED`, `LS_PRICE_SAVED`, `LS_PRICE_NOT_SAVED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LsOrHttp` | `alpn` | `[string]` | ALPN |
| `LsOrHttp` | `bodyMethods` | `[string]` | Body methods |
| `LsOrHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LsOrHttp` | `credential` | `secret` | Credential |
| `LsOrHttp` | `credentialEncode` | `string` | Credential encode |
| `LsOrHttp` | `credentialHeader` | `string` | Credential header |
| `LsOrHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LsOrHttp` | `credentialIn` | `string` | Credential placement |
| `LsOrHttp` | `credentialName` | `string` | Credential name |
| `LsOrHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LsOrHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LsOrHttp` | `credentialScope` | `string` | Credential scope |
| `LsOrHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LsOrHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LsOrHttp` | `hexDigits` | `string` | Hex digits |
| `LsOrHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LsOrHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LsOrHttp` | `lengthPattern` | `string` | Content length |
| `LsOrHttp` | `maxBody` | `number` | Largest body |
| `LsOrHttp` | `maxHead` | `number` | Largest head |
| `LsOrHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LsOrHttp` | `pool` | `string` | Connection pool |
| `LsOrHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LsOrHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LsOrHttp` | `recvBytes` | `number` | Read size |
| `LsOrHttp` | `serverName` | `string` | Server name |
| `LsOrHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LsOrHttp` | `statusLinePattern` | `string` | Status line |
| `LsOrHttp` | `stepOwner` | `string` |  |
| `LsOrHttp` | `streams` | `[string]` | Streams |
| `LsOrHttp` | `targetPattern` | `string` | Target |
| `LsOrHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LsOrHttp` | `tokenPattern` | `string` | Token |
| `LsOrHttp` | `valuePattern` | `string` | Header value |
| `LsDsHttp` | `alpn` | `[string]` | ALPN |
| `LsDsHttp` | `bodyMethods` | `[string]` | Body methods |
| `LsDsHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LsDsHttp` | `credential` | `secret` | Credential |
| `LsDsHttp` | `credentialEncode` | `string` | Credential encode |
| `LsDsHttp` | `credentialHeader` | `string` | Credential header |
| `LsDsHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LsDsHttp` | `credentialIn` | `string` | Credential placement |
| `LsDsHttp` | `credentialName` | `string` | Credential name |
| `LsDsHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LsDsHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LsDsHttp` | `credentialScope` | `string` | Credential scope |
| `LsDsHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LsDsHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LsDsHttp` | `hexDigits` | `string` | Hex digits |
| `LsDsHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LsDsHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LsDsHttp` | `lengthPattern` | `string` | Content length |
| `LsDsHttp` | `maxBody` | `number` | Largest body |
| `LsDsHttp` | `maxHead` | `number` | Largest head |
| `LsDsHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LsDsHttp` | `pool` | `string` | Connection pool |
| `LsDsHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LsDsHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LsDsHttp` | `recvBytes` | `number` | Read size |
| `LsDsHttp` | `serverName` | `string` | Server name |
| `LsDsHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LsDsHttp` | `statusLinePattern` | `string` | Status line |
| `LsDsHttp` | `stepOwner` | `string` |  |
| `LsDsHttp` | `streams` | `[string]` | Streams |
| `LsDsHttp` | `targetPattern` | `string` | Target |
| `LsDsHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LsDsHttp` | `tokenPattern` | `string` | Token |
| `LsDsHttp` | `valuePattern` | `string` | Header value |
| `LsKmHttp` | `alpn` | `[string]` | ALPN |
| `LsKmHttp` | `bodyMethods` | `[string]` | Body methods |
| `LsKmHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LsKmHttp` | `credential` | `secret` | Credential |
| `LsKmHttp` | `credentialEncode` | `string` | Credential encode |
| `LsKmHttp` | `credentialHeader` | `string` | Credential header |
| `LsKmHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LsKmHttp` | `credentialIn` | `string` | Credential placement |
| `LsKmHttp` | `credentialName` | `string` | Credential name |
| `LsKmHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LsKmHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LsKmHttp` | `credentialScope` | `string` | Credential scope |
| `LsKmHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LsKmHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LsKmHttp` | `hexDigits` | `string` | Hex digits |
| `LsKmHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LsKmHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LsKmHttp` | `lengthPattern` | `string` | Content length |
| `LsKmHttp` | `maxBody` | `number` | Largest body |
| `LsKmHttp` | `maxHead` | `number` | Largest head |
| `LsKmHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LsKmHttp` | `pool` | `string` | Connection pool |
| `LsKmHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LsKmHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LsKmHttp` | `recvBytes` | `number` | Read size |
| `LsKmHttp` | `serverName` | `string` | Server name |
| `LsKmHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LsKmHttp` | `statusLinePattern` | `string` | Status line |
| `LsKmHttp` | `stepOwner` | `string` |  |
| `LsKmHttp` | `streams` | `[string]` | Streams |
| `LsKmHttp` | `targetPattern` | `string` | Target |
| `LsKmHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LsKmHttp` | `tokenPattern` | `string` | Token |
| `LsKmHttp` | `valuePattern` | `string` | Header value |
| `LsTraceHttp` | `alpn` | `[string]` | ALPN |
| `LsTraceHttp` | `bodyMethods` | `[string]` | Body methods |
| `LsTraceHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LsTraceHttp` | `credential` | `secret` | Credential |
| `LsTraceHttp` | `credentialEncode` | `string` | Credential encode |
| `LsTraceHttp` | `credentialHeader` | `string` | Credential header |
| `LsTraceHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LsTraceHttp` | `credentialIn` | `string` | Credential placement |
| `LsTraceHttp` | `credentialName` | `string` | Credential name |
| `LsTraceHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LsTraceHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LsTraceHttp` | `credentialScope` | `string` | Credential scope |
| `LsTraceHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LsTraceHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LsTraceHttp` | `hexDigits` | `string` | Hex digits |
| `LsTraceHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LsTraceHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LsTraceHttp` | `lengthPattern` | `string` | Content length |
| `LsTraceHttp` | `maxBody` | `number` | Largest body |
| `LsTraceHttp` | `maxHead` | `number` | Largest head |
| `LsTraceHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LsTraceHttp` | `pool` | `string` | Connection pool |
| `LsTraceHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LsTraceHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LsTraceHttp` | `recvBytes` | `number` | Read size |
| `LsTraceHttp` | `serverName` | `string` | Server name |
| `LsTraceHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LsTraceHttp` | `statusLinePattern` | `string` | Status line |
| `LsTraceHttp` | `stepOwner` | `string` |  |
| `LsTraceHttp` | `streams` | `[string]` | Streams |
| `LsTraceHttp` | `targetPattern` | `string` | Target |
| `LsTraceHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LsTraceHttp` | `tokenPattern` | `string` | Token |
| `LsTraceHttp` | `valuePattern` | `string` | Header value |
| `LsTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `LsTimeout` | `stepOwner` | `string` |  |
| `LsTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `LlmSpendView` | `bodyContent` | `render-ui` | Body content tree |
| `LlmSpendView` | `emptyDescription` | `string` | Empty description |
| `LlmSpendView` | `emptyTitle` | `string` | Empty title |
| `LlmSpendView` | `errorTitle` | `string` | Read error title |
| `LlmSpendView` | `icon` | `string` | Icon |
| `LlmSpendView` | `idleDescription` | `string` | Idle description |
| `LlmSpendView` | `idleTitle` | `string` | Idle title |
| `LlmSpendView` | `linkLabel` | `string` | Row link label |
| `LlmSpendView` | `loadOnInit` | `boolean` | Load when opened |
| `LlmSpendView` | `searchPlaceholder` | `string` | Search placeholder |
| `LlmSpendView` | `slot` | `slot` | Slot |
| `LlmSpendView` | `title` | `string` | Title |
| `LlmSpend` | `cacheTtlMs` | `number` |  |
| `LlmSpend` | `maxPriceRows` | `number` | Price rows per read |
| `LlmSpend` | `maxSnapshotRows` | `number` | Snapshot rows per read |
| `LlmSpend` | `snapshotsKept` | `number` |  |
| `LlmSpend` | `traceOrigin` | `url` | Trace server |
| `LlmSpend` | `usageEvent` | `string` |  |

### `std-load-ramp`

a stepped load test of one HTTP server by closed-loop virtual users (spec/ops/load-ramp.lolo). LOAD_START { key, steps, stepMs, thinkMs, journey, prefix, stream, identities?, spawnBatch?, stopP95Ms?, stopErrorRate? } runs one step per entry of steps, the number of virtual users that step holds: users are added, never removed, between steps, so step n runs steps[n] users at once (a ramp, as k6 stages or Gatling's incrementUsersPerSec ramp it). Each user is one keyed row of std-load-user's LoadVu (composed here, on its own entity, so the ramp's own step clock, a deadline at the step's start plus stepMs (EXEC-TICK-9), is due on the ramp's row alone, EXEC-TICK-5), named vu<i>, with its own client id (<key>-vu<i>): with stream on it first mints a stream ticket (POST <prefix>/api/events/ticket?clientId=<id>) and opens the live stream (GET <prefix>/api/events?ticket=<t>, kept open for the user's life on its own key <vu>/s), then sends the journey's requests in order, forever, each after the one before has answered and thinkMs has passed (std-delay); {client} in a request's path or body is the user's client id. identities lists the headers users send: user i sends entry i modulo the count on every request and its stream; a credential is not one of them (std-http-client refuses it), it is the credential knob, one host credential every user carries. Every answer is one sample: its latency in ms (the dispatch clock from send to answer, measured at the client, so it includes the client's own queueing), its HTTP status (0 for a transport failure) and its label. A step lasts stepMs from the moment its last user was started; only samples answered while it runs count. At its end the step's result is LOAD_STEP_DONE { key, result }, result { step, vus, requests, ok, http4xx, http5xx, transport, rps, p50, p90, p95, p99, max } (ms, nearest-rank percentiles over that step's samples), and the ramp waits for LOAD_CONTINUE { key } so the caller can read the server between steps; after the last step, or after a step past the stop bound (its p95 over stopP95Ms when that is above 0, or its errors, requests less ok, over stopErrorRate of its requests; by default neither stops), LOAD_CONTINUE stops every user (each closes its stream and returns to its defaults once its call in flight answers) and answers LOAD_DONE { key, results }. LOAD_STOP { key } ends the run at once the same way. LOAD_SUMMARIZE { key, results } while idle answers LOAD_SUMMARY { key, summary }: per step of the results of any number of runs, the runs that reached it, the min, median (nearest rank) and max of p50, p95 and rps, and the requests, ok answers and errors summed over those runs. The HTTP client is std-http-keyed on host and port (plain HTTP/1.1; with keepAlive and a pool, answered connections are reused, otherwise every call is its own connection). Subject-agnostic: it knows no app; the journey is the caller's.

```clojure
uses LoadRamp from "std/behaviors/std-load-ramp"
```

Entity: `LoadRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoadUsers` | `VU_START`, `VU_STOP` | `USER_START`, `USER_STOP` |
| `LoadVu` | `VU_START`, `VU_REPLIED`, `VU_FAILED`, `VU_STREAM_LOST`, `VU_STOP`, `VU_NEXT`, `VU_WAKE` | `LOAD_HTTP_SEND`, `LOAD_HTTP_CANCEL`, `LOAD_SAMPLE`, `VU_NEXT`, `VU_STREAM_LOST`, `VU_THINK` |
| `LoadKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `LoadHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LoadThink` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `LoadRamp` | `LOAD_START`, `LOAD_CONTINUE`, `LOAD_STOP`, `LOAD_SUMMARIZE`, `VU_SPAWN`, `SAMPLE`, `STEP_END`, `VU_HALT` | `LOAD_STEP_DONE`, `LOAD_DONE`, `LOAD_FAILED`, `LOAD_SUMMARY`, `VU_SPAWN`, `VU_START`, `VU_HALT`, `VU_STOP`, `STEP_END` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoadKeyed` | `stepOwner` | `string` |  |
| `LoadHttp` | `alpn` | `[string]` | ALPN |
| `LoadHttp` | `bodyMethods` | `[string]` | Body methods |
| `LoadHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LoadHttp` | `credential` | `secret` | Credential |
| `LoadHttp` | `credentialEncode` | `string` | Credential encode |
| `LoadHttp` | `credentialHeader` | `string` | Credential header |
| `LoadHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LoadHttp` | `credentialIn` | `string` | Credential placement |
| `LoadHttp` | `credentialName` | `string` | Credential name |
| `LoadHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LoadHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LoadHttp` | `credentialScope` | `string` | Credential scope |
| `LoadHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LoadHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LoadHttp` | `hexDigits` | `string` | Hex digits |
| `LoadHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LoadHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LoadHttp` | `lengthPattern` | `string` | Content length |
| `LoadHttp` | `maxBody` | `number` | Largest body |
| `LoadHttp` | `maxHead` | `number` | Largest head |
| `LoadHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LoadHttp` | `pool` | `string` | Connection pool |
| `LoadHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LoadHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LoadHttp` | `recvBytes` | `number` | Read size |
| `LoadHttp` | `serverName` | `string` | Server name |
| `LoadHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LoadHttp` | `statusLinePattern` | `string` | Status line |
| `LoadHttp` | `stepOwner` | `string` |  |
| `LoadHttp` | `streams` | `[string]` | Streams |
| `LoadHttp` | `targetPattern` | `string` | Target |
| `LoadHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LoadHttp` | `tokenPattern` | `string` | Token |
| `LoadHttp` | `valuePattern` | `string` | Header value |
| `LoadThink` | `delayMs` | `number` | Delay (ms) |

### `std-load-user`

closed-loop virtual users of one HTTP server, one keyed row each (spec/ops/load-user.lolo), the user half of std-load-ramp. VU_START { vu, clientId, headers, journey, prefix, stream, thinkMs } to LoadUsers starts the row of vu (headers go on every request it sends and on its stream; a credential is not a header: std-http-client refuses one, so it is the credential knob, one host credential for every user): with stream on it first mints a stream ticket (POST <prefix>/api/events/ticket?clientId=<clientId>) and opens the live stream (GET <prefix>/api/events?ticket=<t>) on its own key <vu>/s for the user's life; then it sends the journey's requests in order, forever (when its stream ends, as a server restart ends it, the user mints a new ticket and opens it again before its next request, as a page reconnects), each once the one before has answered and thinkMs has passed (std-delay; at once when thinkMs is 0). {client} in a request's path or body is the user's client id. Every answer is LOAD_SAMPLE { label, ms, status }: the latency in ms on the dispatch clock from send to answer (measured at the client, so it includes the client's own queueing) and the HTTP status, 0 for a transport failure; a ticket that does not parse counts as a failure and stops the user. VU_STOP { vu } stops it once its call in flight answers: it closes its stream and its row returns to its defaults, so the kernel drops it. The HTTP client is std-http-keyed on host and port (plain HTTP/1.1, no keep-alive: every call its own connection). Subject-agnostic: the journey is the caller's.

```clojure
uses LoadUser from "std/behaviors/std-load-user"
```

Entity: `LoadUser` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoadUsers` | `VU_START`, `VU_STOP` | `USER_START`, `USER_STOP` |
| `LoadKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `LoadHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LoadThink` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `LoadVu` | `VU_START`, `VU_REPLIED`, `VU_FAILED`, `VU_STREAM_LOST`, `VU_STOP`, `VU_NEXT`, `VU_WAKE` | `LOAD_HTTP_SEND`, `LOAD_HTTP_CANCEL`, `LOAD_SAMPLE`, `VU_NEXT`, `VU_STREAM_LOST`, `VU_THINK` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoadKeyed` | `stepOwner` | `string` |  |
| `LoadHttp` | `alpn` | `[string]` | ALPN |
| `LoadHttp` | `bodyMethods` | `[string]` | Body methods |
| `LoadHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LoadHttp` | `credential` | `secret` | Credential |
| `LoadHttp` | `credentialEncode` | `string` | Credential encode |
| `LoadHttp` | `credentialHeader` | `string` | Credential header |
| `LoadHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LoadHttp` | `credentialIn` | `string` | Credential placement |
| `LoadHttp` | `credentialName` | `string` | Credential name |
| `LoadHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LoadHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LoadHttp` | `credentialScope` | `string` | Credential scope |
| `LoadHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LoadHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LoadHttp` | `hexDigits` | `string` | Hex digits |
| `LoadHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LoadHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LoadHttp` | `lengthPattern` | `string` | Content length |
| `LoadHttp` | `maxBody` | `number` | Largest body |
| `LoadHttp` | `maxHead` | `number` | Largest head |
| `LoadHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LoadHttp` | `pool` | `string` | Connection pool |
| `LoadHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LoadHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LoadHttp` | `recvBytes` | `number` | Read size |
| `LoadHttp` | `serverName` | `string` | Server name |
| `LoadHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LoadHttp` | `statusLinePattern` | `string` | Status line |
| `LoadHttp` | `stepOwner` | `string` |  |
| `LoadHttp` | `streams` | `[string]` | Streams |
| `LoadHttp` | `targetPattern` | `string` | Target |
| `LoadHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LoadHttp` | `tokenPattern` | `string` | Token |
| `LoadHttp` | `valuePattern` | `string` | Header value |
| `LoadThink` | `delayMs` | `number` | Delay (ms) |

### `std-log-discover`

Discover over the logs of several boxes, each answering std-log-search's log-search hook: the local box (127.0.0.1:8088), this Mac's launchpad (127.0.0.1:4790) and, when its host is set, the remote box, each read by its own std-http-client whose credential knob puts the box's fleet key in the x-fleet-key header (the program never holds it). A search is a lolo predicate over @line (time, level, namespace, message, app, release, box, data), a time window (a preset of the last 15 minutes, hour, day or week, or the range a histogram bar narrows it to) and the levels to read. Run starts a job on every box, one after another (the boxes' clients share one call frame), then polls them, waiting pollMs between rounds on the composed std-delay, until each is done or failed; the board then shows each box's status, the total, a histogram whose bars sum every box's counts over the window (a click on a bar narrows the window to it and runs again), the top values of level, namespace, app, release and box with their counts (a click adds `(= @line.<field> "<value>")` to the query with and, and runs), and the newest hitsShown kept lines of all boxes, newest first, each opening to its whole JSON; Load older runs the same search for the window up to the oldest line shown and appends what it finds. Live tail runs the search again tailMs after each run ends, over the preset window ending now, until it is turned off. Saves keep a search (name, query, preset, levels) as a LogSavedSearch row in the LogSavedRows store, a std-row-store-file under $HOME/.almadar/rows/, so they survive a restart; a saved search opens and runs by name (LD_OPEN_SAVED, which a composer's route can send for a link) and can be deleted.

```clojure
uses LogDiscover from "std/behaviors/std-log-discover"
```

Entity: `LogDiscoverRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LdLocalHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LdLocalHttp` | `HC_CLOSED`, `LD_LOCAL_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `LD_LOCAL_REPLIED`, `HTTP_STREAM_EVENT`, `LD_LOCAL_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LdMacHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LdMacHttp` | `HC_CLOSED`, `LD_MAC_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `LD_MAC_REPLIED`, `HTTP_STREAM_EVENT`, `LD_MAC_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LdRemoteHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LdRemoteHttp` | `HC_CLOSED`, `LD_REMOTE_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `LD_REMOTE_REPLIED`, `HTTP_STREAM_EVENT`, `LD_REMOTE_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LdDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `LogDiscover` | `LD_RUN`, `LD_SEND`, `LD_REPLIED`, `LD_UNREACHED`, `LD_POLL_ROUND`, `LD_ROUND_DONE`, `LD_ELAPSED`, `LD_RUN_AGAIN`, `LD_TAIL`, `LD_SAVE`, `LD_LIST_SAVED`, `LD_SAVED`, `LD_SAVE_FAILED`, `LD_DELETE_SAVED`, `LD_SAVED_LOADED`, `LD_SAVED_UNREAD`, `LD_OPEN_SAVED`, `LD_SAVED_ONE`, `LD_SAVED_MISSING` | `LD_LOCAL_SEND`, `LD_MAC_SEND`, `LD_REMOTE_SEND`, `LD_SEND`, `LD_ROUND_DONE`, `LD_POLL_ROUND`, `LD_RUN_AGAIN`, `LD_RUN_SELF`, `LD_WAIT`, `LD_SHOW_RUNNING`, `LD_SHOW_DONE`, `LD_SHOW_SAVED` |
| `LogDiscoverView` | `QUERY_CHANGED`, `SAVE_NAME_CHANGED`, `SAVE_TOGGLED`, `PRESET_PICKED`, `LEVEL_TOGGLED`, `RUN_CLICKED`, `FIELD_PICKED`, `FILTER_REMOVED`, `FILTERS_CLEARED`, `BAR_PICKED`, `OLDER_CLICKED`, `TAIL_TOGGLED`, `SAVE_CLICKED`, `SAVED_OPENED`, `SAVED_DELETED`, `HIT_PICKED`, `HIT_CLOSED`, `SHOW_RUNNING`, `SHOW_DONE`, `SHOW_SAVED`, `SHOW_OPENED` | `LD_RUN`, `LD_TAIL`, `LD_SAVE`, `LD_OPEN_SAVED`, `LD_DELETE_SAVED`, `LD_LIST_SAVED`, `QUERY_CHANGED`, `SAVE_NAME_CHANGED`, `SAVE_TOGGLED`, `LEVEL_TOGGLED`, `RUN_CLICKED`, `FIELD_PICKED`, `FILTER_REMOVED`, `FILTERS_CLEARED`, `OLDER_CLICKED`, `TAIL_TOGGLED`, `SAVE_CLICKED`, `SAVED_DELETED`, `HIT_CLOSED` |
| `LogDiscoverLink` | none | `LD_LINK_OPENED` |
| `LogSavedRowsRowStoreDriver` | `ROW_READ`, `ROW_LIST`, `ROWS_QUERY`, `ROWS_WRITE`, `FILE_OPENED`, `CHUNK_READ`, `FILE_CLOSED`, `CHUNK_FAILED`, `READ_ABORTED`, `FILE_READ`, `FILE_UNREADABLE`, `FILE_READ_FAILED`, `ROWS_LOADED`, `DIR_READY`, `WRITE_FAILED`, `ROWS_SAVED`, `ROWS_MOVED` | `ROW_FOUND`, `ROWS_LISTED`, `ROWS_PAGE`, `ROWS_IDS`, `ROWS_WRITTEN`, `STORE_UNSUPPORTED`, `STORE_FAILED`, `ROWS_LOADED`, `FILE_UNREADABLE`, `DIR_READY`, `ROWS_SAVED`, `ROWS_MOVED`, `FILE_READ`, `FILE_READ_FAILED`, `FILE_OPENED`, `CHUNK_READ`, `CHUNK_FAILED`, `FILE_CLOSED`, `READ_ABORTED`, `WRITE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LdLocalHttp` | `alpn` | `[string]` | ALPN |
| `LdLocalHttp` | `bodyMethods` | `[string]` | Body methods |
| `LdLocalHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LdLocalHttp` | `credential` | `secret` | Credential |
| `LdLocalHttp` | `credentialEncode` | `string` | Credential encode |
| `LdLocalHttp` | `credentialHeader` | `string` | Credential header |
| `LdLocalHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LdLocalHttp` | `credentialIn` | `string` | Credential placement |
| `LdLocalHttp` | `credentialName` | `string` | Credential name |
| `LdLocalHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LdLocalHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LdLocalHttp` | `credentialScope` | `string` | Credential scope |
| `LdLocalHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LdLocalHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LdLocalHttp` | `hexDigits` | `string` | Hex digits |
| `LdLocalHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LdLocalHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LdLocalHttp` | `lengthPattern` | `string` | Content length |
| `LdLocalHttp` | `maxBody` | `number` | Largest body |
| `LdLocalHttp` | `maxHead` | `number` | Largest head |
| `LdLocalHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LdLocalHttp` | `pool` | `string` | Connection pool |
| `LdLocalHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LdLocalHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LdLocalHttp` | `recvBytes` | `number` | Read size |
| `LdLocalHttp` | `serverName` | `string` | Server name |
| `LdLocalHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LdLocalHttp` | `statusLinePattern` | `string` | Status line |
| `LdLocalHttp` | `stepOwner` | `string` |  |
| `LdLocalHttp` | `streams` | `[string]` | Streams |
| `LdLocalHttp` | `targetPattern` | `string` | Target |
| `LdLocalHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LdLocalHttp` | `tokenPattern` | `string` | Token |
| `LdLocalHttp` | `valuePattern` | `string` | Header value |
| `LdMacHttp` | `alpn` | `[string]` | ALPN |
| `LdMacHttp` | `bodyMethods` | `[string]` | Body methods |
| `LdMacHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LdMacHttp` | `credential` | `secret` | Credential |
| `LdMacHttp` | `credentialEncode` | `string` | Credential encode |
| `LdMacHttp` | `credentialHeader` | `string` | Credential header |
| `LdMacHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LdMacHttp` | `credentialIn` | `string` | Credential placement |
| `LdMacHttp` | `credentialName` | `string` | Credential name |
| `LdMacHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LdMacHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LdMacHttp` | `credentialScope` | `string` | Credential scope |
| `LdMacHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LdMacHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LdMacHttp` | `hexDigits` | `string` | Hex digits |
| `LdMacHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LdMacHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LdMacHttp` | `lengthPattern` | `string` | Content length |
| `LdMacHttp` | `maxBody` | `number` | Largest body |
| `LdMacHttp` | `maxHead` | `number` | Largest head |
| `LdMacHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LdMacHttp` | `pool` | `string` | Connection pool |
| `LdMacHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LdMacHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LdMacHttp` | `recvBytes` | `number` | Read size |
| `LdMacHttp` | `serverName` | `string` | Server name |
| `LdMacHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LdMacHttp` | `statusLinePattern` | `string` | Status line |
| `LdMacHttp` | `stepOwner` | `string` |  |
| `LdMacHttp` | `streams` | `[string]` | Streams |
| `LdMacHttp` | `targetPattern` | `string` | Target |
| `LdMacHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LdMacHttp` | `tokenPattern` | `string` | Token |
| `LdMacHttp` | `valuePattern` | `string` | Header value |
| `LdRemoteHttp` | `alpn` | `[string]` | ALPN |
| `LdRemoteHttp` | `bodyMethods` | `[string]` | Body methods |
| `LdRemoteHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LdRemoteHttp` | `credential` | `secret` | Credential |
| `LdRemoteHttp` | `credentialEncode` | `string` | Credential encode |
| `LdRemoteHttp` | `credentialHeader` | `string` | Credential header |
| `LdRemoteHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LdRemoteHttp` | `credentialIn` | `string` | Credential placement |
| `LdRemoteHttp` | `credentialName` | `string` | Credential name |
| `LdRemoteHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LdRemoteHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LdRemoteHttp` | `credentialScope` | `string` | Credential scope |
| `LdRemoteHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LdRemoteHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LdRemoteHttp` | `hexDigits` | `string` | Hex digits |
| `LdRemoteHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LdRemoteHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LdRemoteHttp` | `lengthPattern` | `string` | Content length |
| `LdRemoteHttp` | `maxBody` | `number` | Largest body |
| `LdRemoteHttp` | `maxHead` | `number` | Largest head |
| `LdRemoteHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LdRemoteHttp` | `pool` | `string` | Connection pool |
| `LdRemoteHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LdRemoteHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LdRemoteHttp` | `recvBytes` | `number` | Read size |
| `LdRemoteHttp` | `serverName` | `string` | Server name |
| `LdRemoteHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LdRemoteHttp` | `statusLinePattern` | `string` | Status line |
| `LdRemoteHttp` | `stepOwner` | `string` |  |
| `LdRemoteHttp` | `streams` | `[string]` | Streams |
| `LdRemoteHttp` | `targetPattern` | `string` | Target |
| `LdRemoteHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LdRemoteHttp` | `tokenPattern` | `string` | Token |
| `LdRemoteHttp` | `valuePattern` | `string` | Header value |
| `LdDelay` | `delayMs` | `number` | Delay (ms) |
| `LogDiscover` | `boxes` | `[string]` | Boxes |
| `LogDiscover` | `hitsShown` | `number` | Lines shown |
| `LogDiscover` | `pollMs` | `number` | Poll interval |
| `LogDiscover` | `savedLimit` | `number` | Saved searches listed |
| `LogDiscover` | `tailMs` | `number` | Live tail interval |
| `LogDiscoverView` | `bars` | `number` | Bars over time |
| `LogDiscoverView` | `bodyContent` | `node` | Body content tree |
| `LogDiscoverView` | `fieldsShown` | `[string]` |  |
| `LogDiscoverView` | `levelChoices` | `[string]` |  |
| `LogDiscoverView` | `title` | `string` |  |
| `LogDiscoverView` | `valuesShown` | `number` |  |
| `LogSavedRowsRowStoreDriver` | `anchor` | `RowStoreAnchor` | Folder anchor |
| `LogSavedRowsRowStoreDriver` | `dir` | `string` | Directory |
| `LogSavedRowsRowStoreDriver` | `queryCapabilities` | `std-row-store-file::QueryCapabilities` |  |
| `LogSavedRowsRowStoreDriver` | `writeCapabilities` | `std-row-store-file::WriteCapabilities` |  |

### `std-log-retention`

keeps a folder of daily log files to a retention per level. The folder (the dir knob, ending in /) holds one subfolder per level with one <YYYY-MM-DD>.jsonl per UTC day, the layout the orb's ALMADAR_LOG_DIR writer keeps. At INIT and then every hour it globs <dir>*/*.jsonl and removes each file whose level has a rule in the keep knob ({ level, days }) and whose day is days or more days before today, so a level keeps exactly its last days day files, today included; a level with no rule and a file whose name is not a day are left alone. The files removed by the last sweep are its entity's removed field, and a file that could not be removed is named in problems. Subject-agnostic: it knows nothing of what writes the files.

```clojure
uses LogRetention from "std/behaviors/std-log-retention"
```

Entity: `LogRetentionRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LogRetention` | `RETENTION_SWEEP`, `RETENTION_GLOBBED`, `RETENTION_UNGLOBBED`, `RETENTION_REMOVE`, `RETENTION_REMOVED`, `RETENTION_UNREMOVED` | `RETENTION_SWEEP`, `RETENTION_REMOVE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LogRetention` | `dir` | `string` | Log folder |
| `LogRetention` | `keep` | `[RetentionRule]` | Days kept per level |

### `std-log-search`

searches a host's log files with a lolo predicate, as jobs an operator starts and polls over the inbound hook log-search (POST /api/hooks/log-search), which verifies the x-fleet-key header against the ORB_FLEET_KEY credential (unset answers 401 and runs nothing). The files are the orb's ALMADAR_LOG_DIR layout: <logDir><level>/<YYYY-MM-DD>.jsonl, one JSON line per log line { severity, time, namespace, message, data }. `{ op: "start", query, from, to, levels }` queues a job and answers 202 { job }: query is a lolo expression over @line, each line read as { time, level (the file's folder), namespace, message, app and release (from data, empty when the line has none), box (the ORB_BOX environment variable, else the box knob), data }; from and to are ISO instants; levels the level folders read (empty reads all). `{ op: "poll", job }` answers 200 with the job: status queued, running, done or failed, the error of a failed one, scanned (lines read in the range), total (lines the predicate kept), hits (the newest sampleSize kept lines, newest first), histogram (buckets counts of kept lines over from..to, equal widths), fields (one { field, value, count } per value of each tracked field among kept lines) and the files read so far of all; an unknown job answers 404. One job runs at a time, the rest wait in order. A job compiles the query with program/read into a program whose one trait keeps `(array/filter @payload.lines (fn line <query>))`, opens it with program/open and no grants (so a query can read nothing and reach nothing), reads the day files in range (levels as asked, days from from to to) in chunks of chunkBytes with os/open and os/read (chunksPerStep chunks per dispatch, a 100 ms tick carrying the scan on, since the kernel caps one cascade), parses each line, keeps the ones whose time lies in range and hands them to the guest one chunk at a time with program/dispatch; a query that does not read or open fails the job with the reason, and a line that is not the declared shape is skipped and counted in skipped. A finished job is kept for jobTtlMs after it ends. Subject-agnostic: it knows nothing of the apps whose lines it reads.

```clojure
uses LogSearch from "std/behaviors/std-log-search"
```

Entity: `LogSearchRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LogSearch` | `LS_BOX_READ`, `LS_BOX_UNREAD`, `LOG_ASKED`, `LS_NEXT_JOB`, `LS_QUERY_READ`, `LS_QUERY_REFUSED`, `LS_QUERY_OPENED`, `LS_FILES`, `LS_FILES_FAILED`, `LS_FILE_NEXT`, `LS_FILE_OPENED`, `LS_FILE_SKIP`, `LS_CHUNK`, `LS_MATCH`, `LS_MATCHED`, `LS_MATCH_FAILED`, `LS_AFTER_MATCH`, `LS_FILE_DONE`, `LS_CLOSED`, `LS_RESUME`, `LS_JOB_END` | `LS_RESUME`, `LOG_ANSWERED`, `LS_NEXT_JOB`, `LS_JOB_END`, `LS_FILE_NEXT`, `LS_FILE_DONE`, `LS_MATCH`, `LS_AFTER_MATCH` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LogSearch` | `box` | `string` | Box name |
| `LogSearch` | `buckets` | `number` | Histogram buckets |
| `LogSearch` | `chunkBytes` | `number` | Chunk size |
| `LogSearch` | `chunksPerStep` | `number` | Chunks per step |
| `LogSearch` | `fieldsTracked` | `[string]` | Fields counted |
| `LogSearch` | `jobTtlMs` | `number` | Job lifetime |
| `LogSearch` | `logDir` | `string` | Log folder |
| `LogSearch` | `sampleSize` | `number` | Hits kept |

### `std-log-ship`

copies a folder of daily log files to S3-compatible storage through std-storage, piece by piece, and keeps the copies to a number of days. The folder (the dir knob, ending in /) holds one subfolder per level with one <YYYY-MM-DD>.jsonl per UTC day, the layout the orb's ALMADAR_LOG_DIR writer keeps. At INIT, then every ten minutes, it globs <dir>*/*.jsonl and, for each file, reads what was written since its last piece (at most pieceBytes at a time), gzips it and uploads it as <prefix><box>/<level>/<day>/<offset, 15 digits>.jsonl.gz, so the pieces of a day concatenated in key order are its file byte for byte. How far each file was shipped is kept in <dir><stateFile> as { <level>/<day>.jsonl: bytes shipped }, written after every piece, so a restart resumes where it stopped; a failed upload ends the pass and the next pass retries from there. Once a UTC day, after a pass, it lists <prefix><box>/ and deletes every piece whose day is keepDays or more days before today. The box name is the ORB_BOX environment variable. The bucket is StorageClient's bucket knob, which the composer sets; the store's host, region and access key id are the LOGS_S3_HOST, LOGS_S3_REGION and LOGS_S3_ACCESS_KEY_ID environment variables and its secret the LOGS_S3_SECRET_ACCESS_KEY credential, names of its own so no hosted app shares them. Subject-agnostic: it knows nothing of what writes the files. A composer keeps each local file until it is shipped (std-log-retention keeping at least two days). An operator reads whether shipping is current over the inbound hook log-ship (POST /api/hooks/log-ship), which verifies the x-fleet-key header against the ORB_FLEET_KEY credential (an unverified request answers 401): { op: "status" } answers 200 { box, ready, shipping, lastPassAt, lastShippedAt, lastError, cleanedDay, shipped }, and any other op answers 400.

```clojure
uses LogShip from "std/behaviors/std-log-ship"
```

Entity: `LogShipRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LogShip` | `SHIP_ASKED`, `SHIP_BOX`, `SHIP_BOX_UNREAD`, `SHIP_STATE_READ`, `SHIP_STATE_MISSING`, `SHIP_PASS`, `SHIP_GLOBBED`, `SHIP_UNGLOBBED`, `SHIP_FILE`, `SHIP_OPENED`, `SHIP_SOUGHT`, `SHIP_READ`, `SHIP_UPLOADED`, `SHIP_STATE_WRITTEN`, `SHIP_STATE_UNWRITTEN`, `SHIP_STORE_FAILED`, `SHIP_FILE_FAILED`, `SHIP_FILE_DONE`, `SHIP_CLOSED`, `SHIP_CLEAN`, `SHIP_LISTED`, `SHIP_DELETE`, `SHIP_DELETED` | `SHIP_PASS`, `SHIP_FILE`, `SHIP_FILE_DONE`, `SHIP_CLEAN`, `SHIP_DELETE`, `SHIP_ANSWERED`, `STORAGE_UPLOAD`, `STORAGE_LIST`, `STORAGE_DELETE` |
| `StorageClient` | `STORAGE_UPLOAD`, `STORAGE_UPLOAD_MANY`, `STORAGE_DOWNLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_GET_SIGNED_URL`, `STORAGE_DO_UPLOAD`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL` | `STORAGE_UPLOADED_MANY`, `STORAGE_FAILED`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_UPLOAD`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL`, `STORAGE_REQUEST` |
| `StorageGate` | `STORAGE_ENV_HOST`, `STORAGE_ENV_HOST_UNREAD`, `STORAGE_ENV_REGION`, `STORAGE_ENV_REGION_UNREAD`, `STORAGE_ENV_KEY_ID`, `STORAGE_ENV_KEY_ID_UNREAD`, `STORAGE_ENV_PUBLIC`, `STORAGE_ENV_PUBLIC_UNREAD`, `STORAGE_REQUEST` | `STORAGE_FAILED`, `STORAGE_READY` |
| `StorageCall` | `STORAGE_CALL_READY`, `STORAGE_ATTEMPT`, `STORAGE_GAVE_UP`, `STORAGE_PUT_REPLIED`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_DOWNLOAD_REPLIED`, `STORAGE_LIST_REPLIED`, `STORAGE_DELETE_REPLIED`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_HTTP_FAILED`, `STORAGE_SIGN_FAILED`, `STORAGE_CLEAR`, `STORAGE_SIGN`, `STORAGE_SIGNED`, `STORAGE_SIGV4_FAILED` | `STORAGE_UPLOADED`, `STORAGE_DOWNLOADED`, `STORAGE_LISTED`, `STORAGE_DELETED`, `STORAGE_SIGNED_URL`, `STORAGE_FAILED`, `STORAGE_BATCH_DONE`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_SIGN_FAILED`, `STORAGE_SIGN`, `STORAGE_SIGV4`, `STORAGE_HTTP_SEND`, `STORAGE_RETRY_START`, `STORAGE_RETRY_FAILED`, `STORAGE_RETRY_END`, `STORAGE_CLEAR` |
| `StorageSigner` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |
| `StorageKeyed` | `STORAGE_NET_SEND`, `STORAGE_NET_CANCEL`, `KEY_REFUSED` | `STORAGE_NET_KEY_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `StorageHttp` | `HC_CLOSED`, `STORAGE_NET_ROW_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `STORAGE_NET_ROW_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `STORAGE_NET_REPLIED`, `HTTP_STREAM_EVENT`, `STORAGE_NET_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `StorageTimeout` | `STORAGE_CLOCK_START`, `STORAGE_CLOCK_SUCCEEDED`, `STORAGE_CLOCK_FAILED`, `STORAGE_CLOCK_CANCEL`, `STORAGE_CLOCK_TIMER_DUE` | `STORAGE_CLOCK_STARTED`, `STORAGE_CLOCK_COMPLETED`, `STORAGE_CLOCK_ASK_FAILED`, `STORAGE_CLOCK_TIMED_OUT`, `STORAGE_CLOCK_TIMER_DUE` |
| `StorageRetry` | `STORAGE_RUN_START`, `STORAGE_RUN_SUCCEEDED`, `STORAGE_RUN_FAILED`, `STORAGE_RUN_CANCEL`, `STORAGE_RUN_TIMER_DUE` | `STORAGE_RUN_ATTEMPT`, `STORAGE_RUN_SCHEDULED`, `STORAGE_RUN_COMPLETED`, `STORAGE_RUN_GAVE_UP`, `STORAGE_RUN_TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LogShip` | `dir` | `string` | Log folder |
| `LogShip` | `keepDays` | `number` | Days kept in the bucket |
| `LogShip` | `pieceBytes` | `number` | Piece size |
| `LogShip` | `prefix` | `string` | Key prefix |
| `LogShip` | `stateFile` | `string` | State file |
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

### `std-model-fit`

decides which model this machine runs, from a declared table and what the host measures; it holds no model knowledge. The options knob is an ordered list ({ id, provider, model, placement: local | remote, memoryGb, diskGb }). MODEL_FIT { requestId, allowRemote } reads the machine's total memory once through std-system-stats (STATS_START, the first STATS_READ, STATS_STOP) and the space free at the modelsPath knob (os/disk-usage), and answers MODEL_FIT_DECIDED { requestId, fits, option, memoryTotalGb, diskFreeGb, refused } with the first option in declared order that fits: a local option fits when memoryGb plus the reserveGb knob is at most the total memory and diskGb is at most the free space; a remote option fits only when allowRemote is true. Every option passed over is in refused with its reason (memory or disk and the gigabytes missing, or remote-not-allowed). When nothing fits, fits is false, option is absent and every option is in refused: nothing is chosen for the person. MODEL_PROBE { requestId, option } times one fixed prompt (the probePrompt and probeMaxTokens knobs) on the chosen option: it emits LLM_GENERATE for the composer's std-llm client and hears that client's result as ProbeAnswered and its failure as ProbeFailed (the composer wires both; this atom carries no model endpoint), then answers MODEL_PROBED { requestId, tokensPerSecond, ok }, ok being tokensPerSecond >= the minTokensPerSecond knob. A stat the host cannot read is MODEL_FIT_FAILED stats_unavailable, a failed probe probe_failed, a request while another is running busy. Gigabytes are 1024^3 bytes. Headless. A mount of the page (INIT) while a fit is being decided or a model timed keeps the request in flight; it used to drop it without an answer.

```clojure
uses ModelFit from "std/behaviors/std-model-fit"
```

Entity: `ModelFitRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ModelFitStats` | `STATS_START`, `STATS_STOP`, `STATS_WATCHED`, `STATS_WATCH`, `STATS_WATCH_CHECK`, `STATS_SAMPLE`, `STATS_MEMORY`, `STATS_MEMORY_FAILED`, `STATS_CPU`, `STATS_CPU_FAILED`, `STATS_LOAD`, `STATS_LOAD_FAILED`, `STATS_UPTIME`, `STATS_UPTIME_FAILED`, `STATS_PROCESSES`, `STATS_PROCESSES_READ`, `STATS_PROCESSES_FAILED`, `STATS_FINISH` | `STATS_READ`, `STATS_FAILED`, `STATS_SAMPLE`, `STATS_WATCH_CHECK`, `STATS_PROCESSES`, `STATS_FINISH`, `STATS_PROCESS_SAMPLE`, `STATS_MEMORY`, `STATS_MEMORY_FAILED`, `STATS_CPU`, `STATS_CPU_FAILED`, `STATS_LOAD`, `STATS_LOAD_FAILED`, `STATS_UPTIME`, `STATS_UPTIME_FAILED` |
| `ModelFit` | `MODEL_FIT`, `MODEL_PROBE`, `StatsRead`, `ProbeAnswered`, `ProbeFailed`, `DISK_READ`, `DISK_FAILED` | `STATS_START`, `STATS_STOP`, `LLM_GENERATE`, `MODEL_FIT_DECIDED`, `MODEL_PROBED`, `MODEL_FIT_FAILED`, `DISK_READ`, `DISK_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ModelFitStats` | `intervalMs` | `number` | Sample interval |
| `ModelFitStats` | `stepOwner` | `string` |  |
| `ModelFitStats` | `watchTimeoutMs` | `number` | Watch timeout |
| `ModelFit` | `minTokensPerSecond` | `number` | Slowest acceptable speed |
| `ModelFit` | `modelsPath` | `string` | Where models are stored |
| `ModelFit` | `options` | `[ModelOption]` | Which models may this machine run, best first? |
| `ModelFit` | `probeMaxTokens` | `number` | Probe length |
| `ModelFit` | `probePrompt` | `string` | Probe prompt |
| `ModelFit` | `reserveGb` | `number` | Memory kept free for everything else |

### `std-name-claim`

unique names that holders claim (a handle, a slug, a namespace). CLAIM_NAME { name, holder, keepHeld? } claims a name for a holder: a name is held by at most one holder and a holder holds one name, so claiming another releases the one it held; the first claim wins and a holder may claim its own name again. A name that does not match the namePattern knob is refused invalid, one the reserved knob lists reserved, one another holder holds taken, and moving off the held name when the caller says it must be kept (keepHeld) kept; NAME_CLAIM_FAILED carries the code, the name it concerns and a message using the label knob. The claim, the release of the old name and the holder's record are one atomic batch, and a name is claimed by creating its lock row under the name as id, so two holders racing for one name cannot both win. NAME_OF { holder } and HOLDER_OF { name } answer who holds what (empty when nobody).

```clojure
uses NameClaim from "std/behaviors/std-name-claim"
```

Entity: `NameClaimRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `NameClaimer` | `CLAIM_NAME`, `HOLDER_LOADED`, `HOLDER_ABSENT`, `NAME_CHECK`, `LOCK_LOADED`, `LOCK_ABSENT`, `NAME_WRITTEN`, `NAME_NOT_WRITTEN`, `NAME_OF`, `NAME_OF_LOADED`, `NAME_OF_ABSENT`, `HOLDER_OF`, `HOLDER_OF_LOADED`, `HOLDER_OF_ABSENT` | `NAME_CLAIMED`, `NAME_CLAIM_FAILED`, `NAME_OF_ANSWERED`, `HOLDER_OF_ANSWERED`, `NAME_CHECK`, `HOLDER_LOADED`, `HOLDER_ABSENT`, `LOCK_LOADED`, `LOCK_ABSENT`, `NAME_WRITTEN`, `NAME_NOT_WRITTEN`, `NAME_OF_LOADED`, `NAME_OF_ABSENT`, `HOLDER_OF_LOADED`, `HOLDER_OF_ABSENT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `NameClaimer` | `label` | `string` | What a name is called |
| `NameClaimer` | `namePattern` | `string` | Name pattern |
| `NameClaimer` | `patternRule` | `string` | Pattern in words |
| `NameClaimer` | `reserved` | `[string]` | Reserved names |

### `std-otel`

OpenTelemetry export over OTLP/HTTP JSON. START_SPAN mints W3C trace and span ids from journaled random bytes and keeps the span in flight in the OtelSpan store; ADD_EVENT attaches a timed event; END_SPAN stamps the end and POSTs every ended, unexported span with its events to <endpoint>/v1/traces; RECORD_METRIC stores one sample and POSTs it to <endpoint>/v1/metrics as a sum, gauge or histogram data point. GET_SPAN and GET_METRICS read the local store. A rejected or unreachable collector answers OTEL_EXPORT_FAILED and leaves the data unexported.

```clojure
uses Otel from "std/behaviors/std-otel"
```

Entity: `OtelMetricRetentionLog` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OtelHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `OtelHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `OtelTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `OtelExporter` | `START_SPAN`, `OTEL_SPAN_DRAWN`, `OTEL_RANDOM_FAILED`, `OTEL_SPAN_STORED`, `OTEL_STORE_FAILED`, `ADD_EVENT`, `OTEL_EVENT_STORED`, `OTEL_EVENT_REFUSED`, `END_SPAN`, `OTEL_SPAN_NOT_ENDED`, `OTEL_SPAN_STAMPED`, `OTEL_ENDING_LOADED`, `OTEL_EVENTS_LOADED`, `RECORD_METRIC`, `OTEL_METRIC_DRAWN`, `OTEL_METRIC_STORED`, `OTEL_METRIC_NOT_STORED`, `OTEL_SEND`, `OTEL_SEND_FAILED`, `OTEL_REPLIED`, `OTEL_TRACES_MARKED`, `OTEL_METRIC_MARKED`, `OTEL_MARK_FAILED`, `GET_SPAN`, `OTEL_SPAN_MISSING`, `OTEL_SPAN_LOADED`, `OTEL_SPAN_EVENTS_LOADED`, `GET_METRICS`, `OTEL_METRICS_LOADED`, `OTEL_READ_FAILED` | `START_SPAN_RESULT`, `END_SPAN_RESULT`, `ADD_EVENT_RESULT`, `RECORD_METRIC_RESULT`, `GET_SPAN_RESULT`, `GET_METRICS_RESULT`, `OTEL_EXPORTED`, `OTEL_EXPORT_FAILED`, `OTEL_SPAN_DRAWN`, `OTEL_METRIC_DRAWN`, `OTEL_RANDOM_FAILED`, `OTEL_SPAN_STORED`, `OTEL_STORE_FAILED`, `OTEL_EVENT_STORED`, `OTEL_EVENT_REFUSED`, `OTEL_SPAN_STAMPED`, `OTEL_SPAN_NOT_ENDED`, `OTEL_ENDING_LOADED`, `OTEL_EVENTS_LOADED`, `OTEL_METRIC_STORED`, `OTEL_METRIC_NOT_STORED`, `OTEL_SEND`, `OTEL_HTTP_SEND`, `OTEL_TRACES_MARKED`, `OTEL_METRIC_MARKED`, `OTEL_MARK_FAILED`, `OTEL_SPAN_LOADED`, `OTEL_SPAN_MISSING`, `OTEL_SPAN_EVENTS_LOADED`, `OTEL_METRICS_LOADED`, `OTEL_READ_FAILED` |
| `OtelMetricRetention` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleDeleted`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |
| `OtelSpanRetention` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleDeleted`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |
| `OtelSpanEventRetention` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleDeleted`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `OtelHttp` | `alpn` | `[string]` | ALPN |
| `OtelHttp` | `bodyMethods` | `[string]` | Body methods |
| `OtelHttp` | `chunkSizePattern` | `string` | Chunk size |
| `OtelHttp` | `credential` | `secret` | Credential |
| `OtelHttp` | `credentialEncode` | `string` | Credential encode |
| `OtelHttp` | `credentialHeader` | `string` | Credential header |
| `OtelHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `OtelHttp` | `credentialIn` | `string` | Credential placement |
| `OtelHttp` | `credentialName` | `string` | Credential name |
| `OtelHttp` | `credentialOptional` | `boolean` | Credential optional |
| `OtelHttp` | `credentialPrefix` | `string` | Credential prefix |
| `OtelHttp` | `credentialScope` | `string` | Credential scope |
| `OtelHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `OtelHttp` | `framingHeaders` | `[string]` | Framing headers |
| `OtelHttp` | `hexDigits` | `string` | Hex digits |
| `OtelHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `OtelHttp` | `keepAlive` | `boolean` | Keep the connection |
| `OtelHttp` | `lengthPattern` | `string` | Content length |
| `OtelHttp` | `maxBody` | `number` | Largest body |
| `OtelHttp` | `maxHead` | `number` | Largest head |
| `OtelHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `OtelHttp` | `pool` | `string` | Connection pool |
| `OtelHttp` | `poolUses` | `number` | Calls per pooled socket |
| `OtelHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `OtelHttp` | `recvBytes` | `number` | Read size |
| `OtelHttp` | `serverName` | `string` | Server name |
| `OtelHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `OtelHttp` | `statusLinePattern` | `string` | Status line |
| `OtelHttp` | `stepOwner` | `string` |  |
| `OtelHttp` | `streams` | `[string]` | Streams |
| `OtelHttp` | `targetPattern` | `string` | Target |
| `OtelHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `OtelHttp` | `tokenPattern` | `string` | Token |
| `OtelHttp` | `valuePattern` | `string` | Header value |
| `OtelTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `OtelTimeout` | `stepOwner` | `string` |  |
| `OtelTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `OtelExporter` | `batchSize` | `number` | Export batch size |
| `OtelExporter` | `epoch` | `instant` | Epoch |
| `OtelExporter` | `maxBatchEvents` | `number` | Event cap per export batch |
| `OtelExporter` | `maxMetricRows` | `number` | Metric sample cap |
| `OtelExporter` | `maxRows` | `number` | Row cap per read |
| `OtelExporter` | `scopeName` | `string` | Instrumentation scope |
| `OtelExporter` | `serviceName` | `string` | Service name |
| `OtelMetricRetention` | `ageDays` | `number` | How old (in days) before a record is deleted? |
| `OtelMetricRetention` | `dateEncoding` | `string` | How is the date field stored? |
| `OtelMetricRetention` | `dateField` | `string` | Which date field measures the record's age? |
| `OtelMetricRetention` | `dryRun` | `boolean` | Run in dry-run mode (nothing deleted)? |
| `OtelMetricRetention` | `enabled` | `boolean` | Delete old records |
| `OtelMetricRetention` | `epoch` | `instant` | Epoch |
| `OtelMetricRetention` | `targetEntity` | `entity` | Target entity |
| `OtelSpanRetention` | `ageDays` | `number` | How old (in days) before a record is deleted? |
| `OtelSpanRetention` | `dateField` | `string` | Which date field measures the record's age? |
| `OtelSpanRetention` | `dryRun` | `boolean` | Run in dry-run mode (nothing deleted)? |
| `OtelSpanRetention` | `enabled` | `boolean` | Delete old records in a status |
| `OtelSpanRetention` | `fromStatus` | `string` | Delete aged records in which status? |
| `OtelSpanRetention` | `statusField` | `string` | Which field holds the status the sweep matches? |
| `OtelSpanRetention` | `targetEntity` | `entity` | Target entity |
| `OtelSpanEventRetention` | `ageDays` | `number` | How old (in days) before a record is deleted? |
| `OtelSpanEventRetention` | `dateEncoding` | `string` | How is the date field stored? |
| `OtelSpanEventRetention` | `dateField` | `string` | Which date field measures the record's age? |
| `OtelSpanEventRetention` | `dryRun` | `boolean` | Run in dry-run mode (nothing deleted)? |
| `OtelSpanEventRetention` | `enabled` | `boolean` | Delete old records |
| `OtelSpanEventRetention` | `epoch` | `instant` | Epoch |
| `OtelSpanEventRetention` | `targetEntity` | `entity` | Target entity |

### `std-package-registry`

the package registry server as one atom, following spec/ops/package-registry.lolo (not bound with uses: its PackageRegistry @ensures obligations are stated on PackageVersion as the trait's own entity, which this atom keeps separate from its request state). It listens to REQUEST_RECEIVED from std-http1 for paths under apiPrefix/packages/ and answers RESPOND { requestId, status, headers, body }, one request at a time with later ones queued: PUT /packages/:name/:version publishes (the bearer must be a live std-api-keys key, verified by std-api-key-verifier: a missing, unknown, revoked or expired key answers 401 UNAUTHORIZED, a verifier that cannot decide 503 STORE_UNAVAILABLE; empty body 400 EMPTY_TARBALL; a stored name+version 409 VERSION_EXISTS), GET /packages/:name/:version answers the version row (404 NOT_FOUND), GET /packages/:name/:version/tarball streams the stored bytes as application/gzip (410 YANKED when yanked), GET /packages/:name lists versions newest publish first, POST /packages/:name/:version/yank (bearer key, verified as for publish) marks the version yanked and is idempotent; every error answers { error, code }, and an unmatched path under the prefix answers 404 NOT_FOUND. PackageVersion rows live in the row store seam (persistent: package_versions); a deployment binds the store. A publish that passes auth, the empty check and the duplicate check is hashed by std-sha256 (sha256 over the tarball bytes, hex), stored as a PackageVersion with that integrity, and answered 201 { name, version, url, integrity } with PACKAGE_PUBLISHED; a tarball std-sha256 cannot hash answers 501 INTEGRITY_UNAVAILABLE and stores nothing. Answers carry no CORS headers (the router owns the policy headers). A server composing it sets std-http-router's `externalPrefix` to apiPrefix/packages/ so the router leaves those paths to this atom (composition pending G-STD-086).

```clojure
uses PackageRegistry from "std/behaviors/std-package-registry"
```

Entity: `RegistryState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Digest` | `SHA256_DIGEST` | `SHA256_DIGESTED`, `SHA256_REFUSED` |
| `ApiKeys` | `VERIFY_KEY`, `SALT_UNUSABLE`, `KEY_ABSENT`, `KEY_FOUND` | `API_KEY_VERIFIED`, `API_KEY_REFUSED`, `SALT_UNUSABLE`, `KEY_FOUND`, `KEY_ABSENT` |
| `PackageRegistry` | `REQUEST_RECEIVED`, `REGISTRY_DONE`, `REGISTRY_ENTER`, `PACKAGE_PUBLISH`, `PACKAGE_YANK`, `REG_KEY_VERIFIED`, `REG_KEY_REFUSED`, `PACKAGE_FETCH`, `PACKAGE_TARBALL`, `PACKAGE_VERSIONS`, `REGISTRY_FOUND`, `REGISTRY_YANKED`, `REGISTRY_MISSING`, `REG_DIGESTED`, `REG_LANGUAGE`, `REGISTRY_PUBLISHED`, `REG_HASH_REFUSED`, `REGISTRY_STORE_REFUSED`, `REGISTRY_LISTED` | `RESPOND`, `PACKAGE_REFUSED`, `VERIFY_KEY`, `REG_HASH`, `REGISTRY_PUBLISHED`, `PACKAGE_PUBLISHED`, `REG_LANGUAGE`, `REGISTRY_ENTER`, `REGISTRY_DONE`, `PACKAGE_PUBLISH`, `PACKAGE_FETCH`, `PACKAGE_TARBALL`, `PACKAGE_VERSIONS`, `PACKAGE_YANK`, `REGISTRY_FOUND`, `REGISTRY_MISSING`, `REGISTRY_LISTED`, `REGISTRY_YANKED`, `REGISTRY_STORE_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ApiKeys` | `prefix` | `string` | Key prefix |
| `ApiKeys` | `salt` | `secret` | Hash salt |
| `PackageRegistry` | `apiPrefix` | `string` | API prefix |
| `PackageRegistry` | `baseUrl` | `string` | Base URL |
| `PackageRegistry` | `maxEntries` | `number` | Archive entry cap |
| `PackageRegistry` | `maxRows` | `number` | Versions per package |
| `PackageRegistry` | `maxUnpackedBytes` | `number` | Unpacked size cap |

### `std-process-sample`

one reading of named processes, through os/process-list. PROCESS_SAMPLE { key, pids } asks for the processes whose ids are listed and answers PROCESS_SAMPLED { key, at, processes, missing, unmeasured }: each listed process the host measures as { pid, rssBytes, cpuSeconds, startedAt } (resident memory in bytes, CPU seconds used since it started, its start time in seconds since 1970), in the order the pids were asked; missing names each pid the host lists no process for (it ended, or never ran), and unmeasured each one it lists without memory, CPU time or start time (a process of another user), never read as zero; at is the reading's time in seconds since 1970. Several readings may be in flight, each under its own key; a key already in flight answers PROCESS_SAMPLE_FAILED { key, code: busy, error } and asks nothing. A refused or failed list answers PROCESS_SAMPLE_FAILED { key, code, error } with the host's failure kind as code. Subject-agnostic: it knows nothing of what the pids are.

```clojure
uses ProcessSample from "std/behaviors/std-process-sample"
```

Entity: `ProcessSampleRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ProcessSample` | `PROCESS_SAMPLE`, `PROCESS_LISTED`, `PROCESS_LIST_FAILED` | `PROCESS_SAMPLED`, `PROCESS_SAMPLE_FAILED` |

### `std-process-watch`

watches the machine's processes and flags the ones that match a declared pattern; it holds no knowledge of any program. PROCESS_WATCH_START begins (asked again while running, it answers the last reading at once, so a page that opens late is not empty) and PROCESS_WATCH_STOP ends; the first reading is taken as soon as the expected commands have been read from the rows, and each later one as soon as intervalMs has passed since the last one ended (checked once a second), so two readings never overlap. A reading asks os/process-list for every process and keeps, for each process the host measures for this user (memory, CPU time and start time not null), its last keepReadings readings under the key pid:startedAt (a pid is reused, a start time is not). The CPU share of an interval is the CPU seconds used between two readings over the seconds between them, as a percent of one core. Each kept process is tested against the patterns knob, a list of { id, kind, names, minAgeSeconds, minRssBytes, cpuPercent, growthBytes, readings }: names is the exact process names the pattern applies to (empty applies to every process); orphaned matches a process the watch first saw under another parent and now sees under process 1 (its parent ended while it was watched; a process that always ran under process 1, as every desktop application and service does, is not orphaned, and neither is one orphaned before the watch began), at least minAgeSeconds old and holding at least minRssBytes; growing matches one whose memory rose in each of its last `readings` intervals, by at least growthBytes in all; busy matches one whose CPU share was at or above cpuPercent in each of its last `readings` intervals; idle matches one at least minAgeSeconds old, holding at least minRssBytes, whose CPU share was at or below cpuPercent in each of its last `readings` intervals. A pattern that needs intervals does not match before the process has that many. Every reading answers PROCESSES_SAMPLED { count, measured, rssBytes, flags, at } with every current match; a match not announced before (the same process and pattern) is also announced once as PROCESS_FLAGGED { flag }, the flag carrying the pid, name, executable, arguments, the exact command line as signature, the pattern id and kind, the age in seconds, the memory in bytes, the CPU share of the last interval and the memory growth over the pattern's readings. Each announced flag is also kept as a ProcessFlagRecord row (id the pid, start time and pattern; the evidence; raisedAt), and the row gets clearedAt when the process no longer matches, so what was flagged and when can be read later by any signed-in person and by an assistant acting for one. PROCESS_VERDICT { signature, verdict } (expected or unwanted) keeps the person's answer as a row whose id is the signature; a process whose signature is expected is never flagged. A host that refuses the table, or a store that cannot be read or written, answers PROCESS_WATCH_FAILED { code, error } (denied, unsupported, io, store) and the watch keeps running. PROCESS_STOP { key } is the person's confirmed answer to stop one process: the watch reads the table again, and only when a process with that pid and that start time is still there (a pid is reused) does it send it TERM with os/kill, which the host allows for a process of the user the program runs as and refuses for any other; it answers PROCESS_STOPPED { key, pid }, or PROCESS_STOP_FAILED { key, code, error } with code gone (no such process any more), busy (another stop is running) or the host's failure kind. The watch never stops a process on its own. ProcessFlags is the page trait for it: it starts the watch when it opens, lists every flagged process with its evidence (the pattern, how long it has run, the memory it holds, its CPU share, its command line), and offers two answers per process, This is expected (the verdict) and Stop it, which asks once more before the stop is sent; a stop's outcome and a failed reading are shown on the page.

```clojure
uses ProcessWatch from "std/behaviors/std-process-watch"
```

Entity: `ProcessWatchRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ProcessWatch` | `PROCESS_WATCH_START`, `PROCESS_WATCH_STOP`, `VERDICTS_READ`, `VERDICTS_FAILED`, `PROCESS_VERDICT`, `VERDICT_CREATE_REFUSED`, `VERDICT_KEPT`, `VERDICT_FAILED`, `PROCESS_STOP`, `STOP_LISTED`, `STOP_SIGNAL`, `STOP_SENT`, `STOP_REFUSED`, `PROCESS_READ`, `PROCESSES_REFUSED`, `PROCESSES_LISTED`, `PROCESSES_JUDGE`, `PROCESSES_REPORT`, `FLAGS_ANNOUNCE`, `FLAG_NEXT`, `FLAG_CREATE_REFUSED`, `FLAG_KEPT`, `FLAG_KEEP_FAILED`, `FLAGS_CLEAR`, `FLAG_CLEARED`, `FLAG_CLEAR_FAILED` | `PROCESSES_SAMPLED`, `PROCESS_FLAGGED`, `PROCESS_WATCH_FAILED`, `PROCESS_STOPPED`, `PROCESS_STOP_FAILED`, `STOP_SIGNAL`, `STOP_LISTED`, `STOP_SENT`, `STOP_REFUSED`, `PROCESS_READ`, `PROCESSES_JUDGE`, `PROCESSES_REPORT`, `FLAGS_ANNOUNCE`, `FLAGS_CLEAR`, `FLAG_NEXT`, `FLAG_KEPT`, `FLAG_CREATE_REFUSED`, `FLAG_KEEP_FAILED`, `FLAG_CLEARED`, `FLAG_CLEAR_FAILED`, `PROCESSES_LISTED`, `PROCESSES_REFUSED`, `VERDICTS_READ`, `VERDICTS_FAILED`, `VERDICT_KEPT`, `VERDICT_CREATE_REFUSED`, `VERDICT_FAILED` |
| `ProcessFlags` | `FlagsSampled`, `FLAG_EXPECTED`, `FLAG_STOP_ASKED`, `FLAG_STOP_CANCELLED`, `FLAG_STOP_CONFIRMED`, `FlagStopped`, `FlagStopFailed`, `FlagsFailed` | `FLAGS_OPENED`, `FLAG_VERDICT`, `FLAG_STOP` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ProcessWatch` | `intervalMs` | `number` | Reading interval |
| `ProcessWatch` | `keepReadings` | `number` | Readings kept |
| `ProcessWatch` | `maxVerdicts` | `number` | Verdicts read |
| `ProcessWatch` | `patterns` | `[ProcessPattern]` | Patterns |

### `std-program-export`

turns a program file into a runnable project for one target shell, the same generation `orb compile` performs, so an app can offer "export as a TypeScript, Rust, Android or iOS project". EXPORT_PROGRAM { path, output, shell } asks program/eval to generate the project: path is the .lolo or .orb file, output the directory the project is written to, shell one of config.shells. It answers PROGRAM_EXPORTED { shell, output, lines, files, warnings, nextSteps } with the report the generator printed, or PROGRAM_EXPORT_FAILED { shell, error } when the shell is not offered, a path is empty, or generation refuses (for example a program that fails validation). One export runs at a time; a request while one runs is refused, never queued silently. Paths are taken as given and resolved by the host against the directory the app runs in.

```clojure
uses ProgramExport from "std/behaviors/std-program-export"
```

Entity: `ProgramExportRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ThemeSheetExport` | `THEME_SHEET_GENERATE`, `THEME_SHEET_PRINT`, `THEME_SHEET_INPUTS`, `THEME_SHEET_FAILED`, `THEME_SHEET_PAINTED`, `THEME_SHEET_PRINT_DONE`, `THEME_SHEET_BUILT` | `THEME_SHEET_GENERATED`, `THEME_SHEET_PRINTED`, `THEME_SHEET_PRINT_DONE`, `THEME_SHEET_REFUSED`, `THEME_SHEET_BOOT`, `THEME_SHEET_INPUTS`, `THEME_SHEET_BUILT`, `THEME_SHEET_FAILED` |
| `ProgramExport` | `EXPORT_PROGRAM`, `EXPORT_GENERATED`, `EXPORT_REFUSED` | `PROGRAM_EXPORTED`, `PROGRAM_EXPORT_FAILED`, `THEME_SHEET_GENERATE` |
| `ThemesBootTheme` | `THEME_KEYS`, `THEME_RESOLVE`, `THEME_MERGE`, `THEME_CSS_VARS`, `THEME_CSS_TEXT`, `THEME_CSS_SHEET`, `THEME_FONT_REFS`, `THEME_CARRY` | `THEME_KEYS_RESULT`, `THEME_RESOLVED`, `THEME_MERGED`, `THEME_CSS_VARS_RESULT`, `THEME_CSS_TEXT_RESULT`, `THEME_CSS_SHEET_RESULT`, `THEME_FONT_REFS_RESULT`, `THEME_CARRIED` |
| `ThemesBootCanvas` | `CANVAS_THEME_PRESET`, `THEME_MERGED`, `CANVAS_THEME_RESOLVE` | `THEME_MERGE`, `CANVAS_THEME_RESOLVE`, `CANVAS_THEME_RESULT` |
| `ThemesBootMotion` | `PARSE_TRANSFORM`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `CSS_TIME_MS`, `RESOLVE_MOTION`, `RESOLVE_NEXT`, `TRANSFORM_RESULT` | `TRANSFORM_RESULT`, `CSS_TIME_RESULT`, `MOTION_RESOLVED`, `TF_STEP`, `TF_PARSED`, `TF_APPLY`, `TF_TRANSLATE`, `TF_Z`, `TF_SCALE`, `RESOLVE_NEXT` |
| `ThemesThemeBoot` | `THEME_BOOT`, `THEME_TOGGLE`, `THEME_RESOLVED`, `THEME_MERGED`, `CANVAS_THEME_RESULT`, `MOTION_RESOLVED`, `THEME_SHEET_BOOT`, `SHEET_NEXT`, `THEME_CSS_VARS_RESULT`, `THEME_CSS_TEXT_RESULT`, `THEME_FONT_REFS_RESULT`, `THEME_CSS_SHEET_RESULT`, `THEME_PART` | `THEME_RESOLVE`, `CANVAS_THEME_PRESET`, `RESOLVE_MOTION`, `THEME_PART`, `SHEET_NEXT`, `THEME_CSS_VARS`, `THEME_CSS_TEXT`, `THEME_FONT_REFS`, `THEME_CSS_SHEET`, `THEME_SHEET`, `THEME_APPLIED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ProgramExport` | `shells` | `[string]` | Offered shells |

### `std-samply`

samples where a process spends its CPU time with samply, through the composed std-cli, and answers its hottest functions. SAMPLY_START { key, pid, rateHz } attaches samply to a running process (os/spawn, its own child) and answers SAMPLY_STARTED; SAMPLY_STOP { key } sends it INT, the signal samply saves on (its --duration does not end an attached recording). SAMPLY_RECORD { key, argv, rateHz } instead runs a command under samply to its end, through std-cli. Either way it samples at rateHz a second, writing <key>.json and its symbol sidecar into the outputDir knob (a directory under HOME, created if missing), then reads both and answers SAMPLY_HOT { key, startTime, samples, cpuUs, functions, output, file }: file the absolute path of the saved recording (<key>.json, kept after the run), output the recorded command's standard output (empty for an attached recording), startTime the recording's start in milliseconds since 1970, samples the weighted sample count over every thread, cpuUs the CPU microseconds those samples cover, and functions each function a sample was in, as { name, lib, selfSamples, totalSamples, selfCpuUs, totalCpuUs } (self: the sample was in the function itself; total: the function was anywhere on the sampled stack, counted once per sample), by self CPU time, highest first, so a thread waiting in the kernel ranks by the CPU it used, not by how often it was seen. A thread's first sample carries the CPU it used before the recording began (samply's delta starts from the thread's start when it attaches), so that sample's CPU is not counted. A frame the symbol sidecar names is reported by that name; one it does not name keeps samply's own label (its address in hex), never a guess. One recording at a time: a second start while one runs answers SAMPLY_FAILED { key, code: busy, error }; a stop with nothing attached answers code idle. A samply run that exits non-zero (on macOS, attaching to a running process needs `samply setup` once), a file that cannot be read or a profile that is not samply's format answers SAMPLY_FAILED { key, code, error }.  Subject-agnostic: it knows nothing of what the process is.

```clojure
uses Samply from "std/behaviors/std-samply"
```

Entity: `SamplyRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Samply` | `SAMPLY_RECORD`, `SAMPLY_START`, `SAMPLY_DIR_MADE`, `SAMPLY_DIR_RESOLVED`, `SAMPLY_SPAWNED`, `SAMPLY_STOP`, `SAMPLY_SIGNALLED`, `SAMPLY_ATTACH_ENDED`, `SAMPLY_DONE`, `SAMPLY_PROFILE_READ`, `SAMPLY_SYMS_READ`, `SAMPLY_FAILED_RUN`, `SAMPLY_HOST_FAILED` | `SAMPLY_HOT`, `SAMPLY_FAILED`, `SAMPLY_RUN`, `SAMPLY_STARTED` |
| `SamplyRunner` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Samply` | `outputDir` | `string` | Where recordings are written |
| `SamplyRunner` | `binaryOutput` | `boolean` | Binary output |
| `SamplyRunner` | `commands` | `[std-cli::CliCommand]` | Commands |
| `SamplyRunner` | `cwd` | `string` | Working directory |
| `SamplyRunner` | `env` | `Map<string,string>` | Environment |
| `SamplyRunner` | `lines` | `boolean` | Line events |
| `SamplyRunner` | `passEnv` | `[string]` | Host variables passed through |
| `SamplyRunner` | `priority` | `string` | Scheduling priority |
| `SamplyRunner` | `stdio` | `string` | Standard streams |
| `SamplyRunner` | `stepOwner` | `string` |  |

### `std-step-runner`

the one step sequencer over std-cli. STEPS_RUN carries a request name, a base argv prefix, an env, the directories the steps run in and an ordered list of steps (args, stdin text, feed, raw stdin bytes by step index, tolerate, and a scope that picks the working directory: root or repo). Each step runs as the command's arguments dirFlag dir, then prefix, then the step's args, through the CLI runner, one at a time. A step that exits non-zero stops the run unless it is tolerated. STEPS_DONE answers every step's text output, bytes output, exit code and stderr in order; STEPS_FAILED answers the step that stopped the run (its index, code step_failed, stderr and stdout) or a run the CLI could not make (cli_spawn_failed). One run at a time: a run asked for while one is in flight is refused with steps_busy, never queued. The caller owns the prefix and env (for git: -c core.hooksPath=/dev/null -c core.fsmonitor=false -c protocol.allow=never and GIT_CEILING_DIRECTORIES) and what the outputs mean. Needs the exec grant for the command and a CLI runner config naming it.

```clojure
uses StepRunner from "std/behaviors/std-step-runner"
```

Entity: `StepRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StepCli` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `StepRunner` | `STEPS_RUN`, `STEP_NEXT`, `STEP_EXEC`, `STEP_RAN`, `STEP_CLI_FAILED` | `STEPS_DONE`, `STEPS_FAILED`, `STEP_NEXT`, `STEP_EXEC`, `STEP_CLI_RUN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StepCli` | `binaryOutput` | `boolean` | Binary output |
| `StepCli` | `commands` | `[std-cli::CliCommand]` | Commands |
| `StepCli` | `cwd` | `string` | Working directory |
| `StepCli` | `env` | `Map<string,string>` | Environment |
| `StepCli` | `lines` | `boolean` | Line events |
| `StepCli` | `passEnv` | `[string]` | Host variables passed through |
| `StepCli` | `priority` | `string` | Scheduling priority |
| `StepCli` | `stdio` | `string` | Standard streams |
| `StepCli` | `stepOwner` | `string` |  |

### `std-system-stats`

the load of the machine the program runs on, sampled on an interval. STATS_START begins sampling and STATS_STOP ends it; a sample is taken as soon as the interval knob's time (intervalMs, kept to the second by the one-second tick that checks it) has passed since the last one ended, so two samples never overlap. A sample reads os/memory-info (total, available, used and used percent), os/cpu-usage (the percent between this ask and the previous one: the host samples across two asks, so the first sample of a run has nothing to compare with), os/load-avg (one, five and fifteen minutes) and os/uptime, one after the other, then the resident memory of the processes STATS_WATCH { pids } names, read by the composed std-process-sample (os/process-list; resident memory in bytes; a pid the host lists no process for is answered in missing and one it will not measure in unmeasured, never as zero memory; an empty pid list reads nothing). Each sample ends with STATS_READ { memoryTotal, memoryUsed, memoryAvailable, memoryPercent, cpuPercent, load1, load5, load15, uptimeSeconds, processes, missing, unmeasured, unavailable, at }; a stat the host cannot answer (the grant is denied, the platform does not support it) is named in STATS_FAILED { stat, code, error } with the host's failure kind as code, listed in unavailable, and left at zero, and the rest of the sample is still taken. STATS_WATCH while sampling takes a sample at once so a new process shows its memory without waiting for the interval. Memory is in bytes. Subject-agnostic: it knows nothing of what the pids are.

```clojure
uses SystemStats from "std/behaviors/std-system-stats"
```

Entity: `SystemStatsRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SystemStatsMeter` | `STATS_START`, `STATS_STOP`, `STATS_WATCHED`, `STATS_WATCH`, `STATS_WATCH_CHECK`, `STATS_SAMPLE`, `STATS_MEMORY`, `STATS_MEMORY_FAILED`, `STATS_CPU`, `STATS_CPU_FAILED`, `STATS_LOAD`, `STATS_LOAD_FAILED`, `STATS_UPTIME`, `STATS_UPTIME_FAILED`, `STATS_PROCESSES`, `STATS_PROCESSES_READ`, `STATS_PROCESSES_FAILED`, `STATS_FINISH` | `STATS_READ`, `STATS_FAILED`, `STATS_SAMPLE`, `STATS_WATCH_CHECK`, `STATS_PROCESSES`, `STATS_FINISH`, `STATS_PROCESS_SAMPLE`, `STATS_MEMORY`, `STATS_MEMORY_FAILED`, `STATS_CPU`, `STATS_CPU_FAILED`, `STATS_LOAD`, `STATS_LOAD_FAILED`, `STATS_UPTIME`, `STATS_UPTIME_FAILED` |
| `StatsProcessSample` | `PROCESS_SAMPLE`, `PROCESS_LISTED`, `PROCESS_LIST_FAILED` | `PROCESS_SAMPLED`, `PROCESS_SAMPLE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SystemStatsMeter` | `intervalMs` | `number` | Sample interval |
| `SystemStatsMeter` | `stepOwner` | `string` |  |
| `SystemStatsMeter` | `watchTimeoutMs` | `number` | Watch timeout |

### `std-training-board`

the model-training instances of one AWS region, read through the aws and ssh CLIs (std-cli, with the host's PATH and HOME passed through). TRAINING_LOAD answers TRAINING_BOARD from the cache within cacheTtlMs; TRAINING_REFRESH reads afresh; a load during a read is answered by that read. A read lists the region's running instances of the instanceTypes families, then, for each one with a public address, runs one ssh command as sshUser with the sshKey identity that prints four sections: the GPU (nvidia-smi: name, temperature, memory used and total, utilization; each number is the value's leading token), the first process matching processPattern (pid, cpu, memory in MiB, elapsed time, command), the uptime, and the last logLines lines of the first readable logPaths file. From the log it keeps the last tailLines lines and the epochs in the trainer's declared formats: an `Epoch N | key=value … (Ts)` line (best when it carries *BEST*), and a Hugging Face Trainer metrics dict (its epoch times 1000, rounded). An instance ssh cannot reach, or without a public address, keeps its listing with every other part absent.

```clojure
uses TrainingBoard from "std/behaviors/std-training-board"
```

Entity: `TrainingBoard` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `TrAws` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `TrSsh` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `TrainingView` | `BOARD_OPEN`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `BOARD_LOADING`, `BOARD_SHOW`, `BOARD_FAILED`, `BOARD_DETAIL`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED`, `ROW_ACTION_CLICKED` | `BOARD_LOAD`, `BOARD_REFRESH`, `BOARD_ROW_OPENED`, `BOARD_ROW_ACTION`, `ROW_ACTION_CLICKED`, `LOAD_CLICKED`, `REFRESH_CLICKED`, `ROW_TOGGLED`, `SEARCHED`, `SECTION_PICKED` |
| `TrainingStatus` | `TR_SHOW`, `TR_ROW_OPENED`, `TRAINING_LOAD`, `TRAINING_REFRESH`, `TR_RAN`, `TR_CLI_FAILED`, `TR_NEXT`, `TR_SKIP` | `TRAINING_BOARD`, `TR_BOARD_LOADING`, `TR_BOARD_SHOW`, `TR_BOARD_FAILED`, `TR_BOARD_DETAIL`, `TR_SHOW`, `TR_AWS`, `TR_SSH`, `TR_NEXT`, `TR_SKIP` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `TrAws` | `binaryOutput` | `boolean` | Binary output |
| `TrAws` | `commands` | `[std-cli::CliCommand]` | Commands |
| `TrAws` | `cwd` | `string` | Working directory |
| `TrAws` | `env` | `Map<string,string>` | Environment |
| `TrAws` | `lines` | `boolean` | Line events |
| `TrAws` | `passEnv` | `[string]` | Host variables passed through |
| `TrAws` | `priority` | `string` | Scheduling priority |
| `TrAws` | `stdio` | `string` | Standard streams |
| `TrAws` | `stepOwner` | `string` |  |
| `TrSsh` | `binaryOutput` | `boolean` | Binary output |
| `TrSsh` | `commands` | `[std-cli::CliCommand]` | Commands |
| `TrSsh` | `cwd` | `string` | Working directory |
| `TrSsh` | `env` | `Map<string,string>` | Environment |
| `TrSsh` | `lines` | `boolean` | Line events |
| `TrSsh` | `passEnv` | `[string]` | Host variables passed through |
| `TrSsh` | `priority` | `string` | Scheduling priority |
| `TrSsh` | `stdio` | `string` | Standard streams |
| `TrSsh` | `stepOwner` | `string` |  |
| `TrainingView` | `bodyContent` | `render-ui` | Body content tree |
| `TrainingView` | `emptyDescription` | `string` | Empty description |
| `TrainingView` | `emptyTitle` | `string` | Empty title |
| `TrainingView` | `errorTitle` | `string` | Read error title |
| `TrainingView` | `icon` | `string` | Icon |
| `TrainingView` | `idleDescription` | `string` | Idle description |
| `TrainingView` | `idleTitle` | `string` | Idle title |
| `TrainingView` | `linkLabel` | `string` | Row link label |
| `TrainingView` | `loadOnInit` | `boolean` | Load when opened |
| `TrainingView` | `searchPlaceholder` | `string` | Search placeholder |
| `TrainingView` | `slot` | `slot` | Slot |
| `TrainingView` | `title` | `string` | Title |
| `TrainingStatus` | `cacheTtlMs` | `number` |  |
| `TrainingStatus` | `instanceTypes` | `[string]` |  |
| `TrainingStatus` | `logLines` | `number` |  |
| `TrainingStatus` | `logPaths` | `[string]` |  |
| `TrainingStatus` | `processPattern` | `string` |  |
| `TrainingStatus` | `region` | `string` |  |
| `TrainingStatus` | `sshKey` | `string` |  |
| `TrainingStatus` | `sshUser` | `string` |  |
| `TrainingStatus` | `tailLines` | `number` |  |

### `std-workspace`

a viewer's project workspace as a git repository, run entirely by the kernel's os/ effects (no host provider). Requests are queued and run one at a time: tree, read, write and remove a file, snapshot (a commit), history with undo/redo flags, the file changes of one snapshot, and restore, undo and redo (each a new commit carrying its own trailer). A workspace lives at <root>/<owner>/<workspace>, where owner and workspace are reversible one-segment encodings, and is found again by the appId in its .almadar/app-marker.json. Which workspaces a viewer may open is declared: scope own opens any id inside the viewer's own owner directory, scope listed also requires the viewer and workspace in the access knob. Every git call is os/spawn git with -C naming the workspace directory. Store disk keeps the workspaces only under root. Store bucket treats root as a cache: a cold workspace is restored from workspaces/<owner>/<workspace>/files/ and its git history from the base and incremental bundles under .../history/, and every write, remove, snapshot, restore, undo and redo is mirrored back through the StorageClient trait (std-storage over SigV4: Google Cloud Storage's S3 interoperability endpoint with HMAC keys, or any S3-compatible service). A file that is not valid UTF-8 text answers WORKSPACE_READ_FAILED with code not-text. Needs fs read and create on the root, the exec grant for git and, in bucket mode, the storage origin in egress. Residual authority: the exec grant is for the git executable, and the grant checks only git's working directory, so git itself can reach any path through its arguments; the atom's own owner/workspace/path/oid checks, not a grant, confine them to the workspace.

```clojure
uses Workspace from "std/behaviors/std-workspace"
```

Entity: `WorkspaceJob` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WorkspaceGit` | `CLI_CANCEL`, `CLI_RUN`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_SPAWNED`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_HOST_FAILED`, `CLI_EXITED` | `CLI_LINES`, `CLI_DONE`, `CLI_FAILED`, `CLI_SPAWNED`, `CLI_ENV_NEXT`, `CLI_ENV_READ`, `CLI_STDIN_WRITTEN`, `CLI_STDIN_FAILED`, `CLI_STDIN_CLOSED`, `CLI_SPAWN_FAILED`, `CLI_OUT_CHUNK`, `CLI_ERR_CHUNK`, `CLI_EXITED`, `CLI_HOST_FAILED` |
| `WorkspaceSteps` | `STEPS_RUN`, `STEP_NEXT`, `STEP_EXEC`, `STEP_RAN`, `STEP_CLI_FAILED` | `STEPS_DONE`, `STEPS_FAILED`, `STEP_NEXT`, `STEP_EXEC`, `STEP_CLI_RUN` |
| `WorkspaceClient` | `WORKSPACE_TREE`, `WORKSPACE_READ_FILE`, `WORKSPACE_WRITE_FILE`, `WORKSPACE_REMOVE_FILE`, `WORKSPACE_SNAPSHOT`, `WORKSPACE_HISTORY`, `WORKSPACE_CHANGES`, `WORKSPACE_RESTORE`, `WORKSPACE_UNDO`, `WORKSPACE_REDO`, `WS_NEXT`, `WS_BEGIN`, `WS_ROOT_READY`, `WS_START`, `WS_STEPS_DONE`, `WS_STEPS_FAILED`, `WS_STEP_ERROR`, `WS_FAIL`, `WS_SCRIPT_DONE`, `WS_OPENED`, `WS_TARGET`, `WS_STAGE`, `WS_APPLY`, `WS_B_START`, `WS_B_RUN`, `WS_B_UPLOADED`, `WS_B_DELETED`, `WS_B_DOWNLOADED`, `WS_B_LISTED`, `WS_B_ADVANCE`, `WS_B_FAILED`, `WS_B_DONE`, `WS_FINISH`, `WS_ARCH`, `WS_SYNC_DONE`, `WS_R_NEXT`, `WS_R_GOT`, `WS_R_ERR`, `WS_R_DONE`, `WS_W_NEXT`, `WS_W_MKDIR_OK`, `WS_W_WROTE`, `WS_W_ERR`, `WS_W_DONE`, `WS_RM_OK`, `WS_RM_ERR`, `WS_WALK_INIT`, `WS_WALK_START`, `WS_WALK_LISTED`, `WS_WALK_ERR`, `WS_WALK_NEXT`, `WS_WALK_STATED`, `WS_WALK_DONE`, `WS_INIT`, `WS_SYNC` | `WORKSPACE_TREE_LOADED`, `WORKSPACE_FILE_READ`, `WORKSPACE_FILE_WRITTEN`, `WORKSPACE_FILE_REMOVED`, `WORKSPACE_SNAPSHOT_TAKEN`, `WORKSPACE_HISTORY_LOADED`, `WORKSPACE_CHANGES_LOADED`, `WORKSPACE_HISTORY_STEPPED`, `WORKSPACE_TREE_FAILED`, `WORKSPACE_READ_FAILED`, `WORKSPACE_WRITE_FAILED`, `WORKSPACE_REMOVE_FAILED`, `WORKSPACE_SNAPSHOT_FAILED`, `WORKSPACE_HISTORY_FAILED`, `WORKSPACE_CHANGES_FAILED`, `WORKSPACE_STEP_FAILED`, `WS_NEXT`, `WS_BEGIN`, `WS_START`, `WS_STEPS_RUN`, `WS_SCRIPT_DONE`, `WS_ROOT_READY`, `WS_STEP_ERROR`, `STORAGE_UPLOAD`, `STORAGE_DOWNLOAD`, `STORAGE_DELETE`, `STORAGE_LIST`, `WS_INIT`, `WS_FINISH`, `WS_SYNC`, `WS_SYNC_DONE`, `WS_ARCH`, `WS_B_START`, `WS_B_RUN`, `WS_B_ADVANCE`, `WS_B_DONE`, `WS_WALK_INIT`, `WS_WALK_START`, `WS_WALK_NEXT`, `WS_WALK_DONE`, `WS_R_NEXT`, `WS_R_DONE`, `WS_W_NEXT`, `WS_W_DONE`, `WS_R_GOT`, `WS_R_ERR`, `WS_W_MKDIR_OK`, `WS_W_WROTE`, `WS_W_ERR`, `WS_RM_OK`, `WS_RM_ERR`, `WS_WALK_LISTED`, `WS_WALK_STATED`, `WS_WALK_ERR`, `WS_OPENED`, `WS_TARGET`, `WS_STAGE`, `WS_APPLY`, `WS_FAIL` |
| `StorageClient` | `STORAGE_UPLOAD`, `STORAGE_UPLOAD_MANY`, `STORAGE_DOWNLOAD`, `STORAGE_LIST`, `STORAGE_DELETE`, `STORAGE_GET_SIGNED_URL`, `STORAGE_DO_UPLOAD`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL` | `STORAGE_UPLOADED_MANY`, `STORAGE_FAILED`, `STORAGE_RESOLVE`, `STORAGE_PUT`, `STORAGE_BATCH_NEXT`, `STORAGE_DO_UPLOAD`, `STORAGE_DO_UPLOAD_MANY`, `STORAGE_DO_DOWNLOAD`, `STORAGE_DO_LIST`, `STORAGE_DO_DELETE`, `STORAGE_DO_SIGNED_URL`, `STORAGE_REQUEST` |
| `StorageGate` | `STORAGE_ENV_HOST`, `STORAGE_ENV_HOST_UNREAD`, `STORAGE_ENV_REGION`, `STORAGE_ENV_REGION_UNREAD`, `STORAGE_ENV_KEY_ID`, `STORAGE_ENV_KEY_ID_UNREAD`, `STORAGE_ENV_PUBLIC`, `STORAGE_ENV_PUBLIC_UNREAD`, `STORAGE_REQUEST` | `STORAGE_FAILED`, `STORAGE_READY` |
| `StorageCall` | `STORAGE_CALL_READY`, `STORAGE_ATTEMPT`, `STORAGE_GAVE_UP`, `STORAGE_PUT_REPLIED`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_DOWNLOAD_REPLIED`, `STORAGE_LIST_REPLIED`, `STORAGE_DELETE_REPLIED`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_HTTP_FAILED`, `STORAGE_SIGN_FAILED`, `STORAGE_CLEAR`, `STORAGE_SIGN`, `STORAGE_SIGNED`, `STORAGE_SIGV4_FAILED` | `STORAGE_UPLOADED`, `STORAGE_DOWNLOADED`, `STORAGE_LISTED`, `STORAGE_DELETED`, `STORAGE_SIGNED_URL`, `STORAGE_FAILED`, `STORAGE_BATCH_DONE`, `STORAGE_PUT_PRESIGNED`, `STORAGE_PUT_DONE`, `STORAGE_SIGNED_REPLIED`, `STORAGE_HTTP_ERROR`, `STORAGE_SIGN_FAILED`, `STORAGE_SIGN`, `STORAGE_SIGV4`, `STORAGE_HTTP_SEND`, `STORAGE_RETRY_START`, `STORAGE_RETRY_FAILED`, `STORAGE_RETRY_END`, `STORAGE_CLEAR` |
| `StorageSigner` | `SIGV4_SIGN` | `SIGV4_SIGNED`, `SIGV4_FAILED` |
| `StorageKeyed` | `STORAGE_NET_SEND`, `STORAGE_NET_CANCEL`, `KEY_REFUSED` | `STORAGE_NET_KEY_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `StorageHttp` | `HC_CLOSED`, `STORAGE_NET_ROW_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `STORAGE_NET_ROW_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `STORAGE_NET_REPLIED`, `HTTP_STREAM_EVENT`, `STORAGE_NET_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `StorageTimeout` | `STORAGE_CLOCK_START`, `STORAGE_CLOCK_SUCCEEDED`, `STORAGE_CLOCK_FAILED`, `STORAGE_CLOCK_CANCEL`, `STORAGE_CLOCK_TIMER_DUE` | `STORAGE_CLOCK_STARTED`, `STORAGE_CLOCK_COMPLETED`, `STORAGE_CLOCK_ASK_FAILED`, `STORAGE_CLOCK_TIMED_OUT`, `STORAGE_CLOCK_TIMER_DUE` |
| `StorageRetry` | `STORAGE_RUN_START`, `STORAGE_RUN_SUCCEEDED`, `STORAGE_RUN_FAILED`, `STORAGE_RUN_CANCEL`, `STORAGE_RUN_TIMER_DUE` | `STORAGE_RUN_ATTEMPT`, `STORAGE_RUN_SCHEDULED`, `STORAGE_RUN_COMPLETED`, `STORAGE_RUN_GAVE_UP`, `STORAGE_RUN_TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WorkspaceGit` | `binaryOutput` | `boolean` | Binary output |
| `WorkspaceGit` | `commands` | `[std-cli::CliCommand]` | Commands |
| `WorkspaceGit` | `cwd` | `string` | Working directory |
| `WorkspaceGit` | `env` | `Map<string,string>` | Environment |
| `WorkspaceGit` | `lines` | `boolean` | Line events |
| `WorkspaceGit` | `passEnv` | `[string]` | Host variables passed through |
| `WorkspaceGit` | `priority` | `string` | Scheduling priority |
| `WorkspaceGit` | `stdio` | `string` | Standard streams |
| `WorkspaceGit` | `stepOwner` | `string` |  |
| `WorkspaceClient` | `access` | `[WorkspaceAccess]` | Allowed workspaces |
| `WorkspaceClient` | `appPaths` | `[string]` | History pathspecs |
| `WorkspaceClient` | `bucket` | `string` | Bucket |
| `WorkspaceClient` | `gitPath` | `string` | Executable search path |
| `WorkspaceClient` | `gitignore` | `string` | Ignore rules |
| `WorkspaceClient` | `root` | `string` | Workspaces root |
| `WorkspaceClient` | `scope` | `string` | Who may open what |
| `WorkspaceClient` | `store` | `string` | Workspace store |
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

---

← [Connectors](../../reference/behaviors/connect.md) · [Developer tools](../../reference/behaviors/dev.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/ops)
