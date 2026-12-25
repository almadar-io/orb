<!-- Generated from the Orb site docs (/docs/reference/behaviors/auth) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Authentication

14 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-api-key-verifier`

decides whether a presented bearer is a live API key. VERIFY_KEY { requestId, token } (answers echo requestId) refuses a bearer without the key prefix (not-a-key), hashes the rest with scrypt (N 16384, r 8, p 1, 32 bytes, hex) over the salt credential exactly as std-api-keys minted it, and looks the row up by that hash: no row is unknown, a revoked row revoked, a row with an expiresAt that is not after now expired. A salt that is missing or not non-empty hex refuses salt. A live key answers API_KEY_VERIFIED { owner, claims }: the row's owner acts, and claims is the row's remaining fields (everything but id, owner, revoked, expiresAt) as name/value pairs. A row that names no owner refuses lookup. The key itself is never stored or emitted. Each presented key is its own row: a composer keys VERIFY_KEY per its request (std-http-server and std-package-registry: key-<requestId>), the row holds that request's hash and requestId while its lookup is in flight, answers it once with its own requestId, and writes its fields back to their defaults so it ends (EXEC-STEP-1b) on every answer; a bearer that is not a key is refused at once and leaves nothing behind. A second VERIFY_KEY under a key in flight is refused busy, never queued. The app binds its own key entity through composition (linkedEntity); there is no ALMADAR_API_KEY_ENTITY env.

```clojure
uses ApiKeyVerifier from "std/behaviors/std-api-key-verifier"
```

```clojure
uses ApiKeys from "std/behaviors/std-api-keys"
```

```clojure
uses AuditCapture from "std/behaviors/std-audit-capture"
```

Entity: `AuditEntry` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AuditCaptureListener` | `EntityMutated`, `AUDIT_WRITE_FAILED` | `AuditRecorded`, `AUDIT_WRITE_REJECTED`, `AUDIT_WRITE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AuditCaptureListener` | `captureBeforeAfter` | `boolean` | Store before-and-after snapshots? |
| `AuditCaptureListener` | `captureEntity` | `entity` | Entity to audit |
| `AuditCaptureListener` | `captureEventTypes` | `[string]` | Event-kind filter |
| `AuditCaptureListener` | `enabled` | `boolean` | Track every change |
| `AuditCaptureListener` | `excludeFields` | `[string]` | Skip fields |

### `std-bearer-verify`

turns a raw Authorization header (the exact-case Bearer prefix, as Rust) into a sealed Verified through the native jws/verify operator. Two traits. BearerVerifier is one row per request: a composer keys BEARER_VERIFY { requestId?, authorization?, attempt? } per its request (std-http-server: bv-<requestId>), and the row alone holds that request's token and requestId, judges it and answers it once. BearerKeys is the program's one key owner: it reads the settings, keeps the key cache, fetches and converts the keys, and answers each row under the key the row asked with; it never sees a token and never answers a verdict. No header answers BEARER_ANONYMOUS and a header that is not Bearer <three-segment token> whose first two segments are base64url JSON refuses malformed, both at once with nothing kept. Any other bearer asks the owner (BEARER_KEYS_ASK { key, kid, apiKey }), which answers BEARER_KEYS_GIVEN { key, outcome, keysEnabled, issuer, audience, keys } routed per key back to that row only: settings for an API key row, keys when the fresh cache holds the token kid, fetched once a key fetch lands, unavailable when it fails, busy when the owner's list is full. Keys are fetched from the jwksPath knob with one GET asked of a composed std-http-client trait (BV_GET out; its HTTP_REPLIED routes to the owner's JWKS_RAW and its HTTP_FAILED to JWKS_UNREACHABLE; the host, port and TLS name are that trait's knobs), as a JWK Set or as x509 certificates (each read through std-x509 and converted to a base64url JWK), kept until now plus the response max-age, and refetched on expiry or when a token kid is absent from the cache; rows that need a fetch while one is in flight wait on it, rows whose kid is cached are answered at once. Asks that arrive before the settings are read are held, never answered from defaults. The owner holds at most maxQueue asks while it reads the settings and at most maxQueue rows waiting on one fetch; one more is answered busy and its request refused busy. jws/verify checks the signature (the kid picks the key), exp, nbf, iss, aud and sub against the issuer and audience the owner read and the clockSkewSeconds knob; a failure refuses with its kind (malformed, algorithm, key, signature, claim, expired, not-yet-valid, issuer, audience); a fetched key set without the token kid refuses unknown-key, an empty or failed one keys-unavailable. The row then applies the claim policy over Verified.claims (knobs requireAuthTime, allowedTenants): issued-in-future, auth-time, tenant. Success is BEARER_VERIFIED { requestId, verified } carrying the sealed Verified; the role is never read from a claim. A bearer starting with the keyPrefix knob goes only to std-api-key-verifier (VERIFY_KEY, answers API_KEY_VERIFIED/API_KEY_REFUSED, which a composer routes back per the same request key) when ALMADAR_API_KEY_SALT is set (read at boot), else is refused keys-disabled; it never falls back to the JWT path, and a non-key bearer never reaches the key path. A verified key is BEARER_KEY_VERIFIED with the owner and the key claims (an API key makes no Verified). Every verdict carries the requestId of the row that holds the token, and every path (verified, refused by jws/verify or the policy, malformed, anonymous, keys disabled, key fetch failed, unknown key, busy, an API key answered) writes the row back to its defaults so it ends (EXEC-STEP-1b); a row that did not ask ignores an answer. A second BEARER_VERIFY under a key in flight is refused busy, never queued. Declare the JWKS host as a net grant on the program that composes the HTTP client.

```clojure
uses BearerVerify from "std/behaviors/std-bearer-verify"
```

Entity: `BearerCheck` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BearerVerifier` | `BEARER_VERIFY`, `BEARER_KEYS_GIVEN`, `API_KEY_VERIFIED`, `API_KEY_REFUSED`, `BEARER_CHECK`, `BEARER_FAILED`, `TOKEN_VERIFIED` | `BEARER_VERIFIED`, `BEARER_KEY_VERIFIED`, `BEARER_ANONYMOUS`, `BEARER_REFUSED`, `BEARER_CHECK`, `TOKEN_VERIFIED`, `BEARER_FAILED`, `VERIFY_KEY`, `BEARER_KEYS_ASK` |
| `BearerKeys` | `SETTINGS_READ`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `SETTINGS_CHECK`, `BEARER_KEYS_ASK`, `HELD_DRAIN`, `KEYS_ANSWER`, `JWKS_RAW`, `JWKS_REPLIED`, `JWKS_UNREACHABLE`, `X509_PARSED`, `X509_REFUSED` | `BEARER_KEYS_GIVEN`, `BEARER_KEYS_ASK`, `HELD_DRAIN`, `KEYS_ANSWER`, `X509_PARSE`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `SETTINGS_READ`, `SETTINGS_CHECK`, `BV_GET`, `JWKS_REPLIED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BearerVerifier` | `allowedTenants` | `[string]` | Allowed tenants |
| `BearerVerifier` | `clockSkewSeconds` | `number` | Clock skew (s) |
| `BearerVerifier` | `epoch` | `instant` |  |
| `BearerVerifier` | `keyPrefix` | `string` | API key prefix |
| `BearerVerifier` | `refuseFutureIssue` | `boolean` | Refuse a future iat |
| `BearerVerifier` | `requireAuthTime` | `boolean` | Require auth_time |
| `BearerKeys` | `audience` | `string` | Audience |
| `BearerKeys` | `audiences` | `[string]` | Further audiences |
| `BearerKeys` | `issuer` | `string` | Issuer |
| `BearerKeys` | `issuerFromEnv` | `boolean` | Issuer from environment |
| `BearerKeys` | `jwksMethod` | `string` | JWKS method |
| `BearerKeys` | `jwksPath` | `string` | JWKS path |
| `BearerKeys` | `keysFormat` | `string` | Key document format |
| `BearerKeys` | `keysMaxAgeSeconds` | `number` | Key cache time |
| `BearerKeys` | `maxQueue` | `number` | Waiting bound |

### `std-credential-admin`

the policy of credential administration, as pure answers over the facts the host hands in; the host owns the store and the environment, the atom owns every rule. CRED_ADMIN_GATE: a list is open; set, remove, test, mode and rotate need a role among the admin roles (the list the caller parsed from its environment, admin and owner when it names none), failing closed on a missing, empty or differently cased role with AUTH_ERROR and the message forbidden: "<verb>" requires one of roles: <a, b>. CRED_ADMIN_SETTABLE: only a credential the named service declares may be written or removed. CRED_ADMIN_MASK and CRED_ADMIN_SAVE: only the last four UTF-16 units of a value ever leave. CRED_ADMIN_CATALOG: the registry services, a status row for those whose backend is production, simulated or stub and that are not credentials or workspace, then the program's own credential groups, each credential once. CRED_ADMIN_LIST: the masked inventory (store over environment over none, the environment hidden when the store alone decides, stored rows no group declares listed as stored connection references) and each service's status (real, mocked, not configured). CRED_ADMIN_TEST: credential presence only, never a live probe. CRED_ADMIN_MODE and CRED_ADMIN_ENV_MODE: the exact mock or real request, and the mock flag the environment names. CRED_ADMIN_SOURCE: the source word is store only when exactly "store", and the four host-setting names stay on the environment. CRED_ADMIN_SEED: the boot seed plan, each declared name once that the store lacks and the environment sets, names only. CRED_ADMIN_BOOT_CHECK: the required credentials of the called services that are not held. CRED_ADMIN_REQUIRE_STORE: set, remove and rotate need a store, and set adds the refusal tail. Encrypted storage, the store port and the boot execution stay with the host.

```clojure
uses CredentialAdmin from "std/behaviors/std-credential-admin"
```

Entity: `CredentialAdminRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CredentialAdmin` | `CRED_ADMIN_GATE`, `CRED_ADMIN_SETTABLE`, `CRED_ADMIN_MASK`, `CRED_ADMIN_SAVE`, `CRED_ADMIN_CATALOG`, `CRED_ADMIN_LIST`, `CRED_ADMIN_TEST`, `CRED_ADMIN_MODE`, `CRED_ADMIN_ENV_MODE`, `CRED_ADMIN_SOURCE`, `CRED_ADMIN_SEED`, `CRED_ADMIN_BOOT_CHECK`, `CRED_ADMIN_REQUIRE_STORE` | `CRED_ADMIN_ALLOWED`, `CRED_ADMIN_REFUSED`, `CRED_ADMIN_MASKED`, `CRED_ADMIN_SAVED`, `CRED_ADMIN_CATALOGED`, `CRED_ADMIN_LISTED`, `CRED_ADMIN_TESTED`, `CRED_ADMIN_MODE_SET`, `CRED_ADMIN_SOURCED`, `CRED_ADMIN_SEED_PLAN`, `CRED_ADMIN_OWED` |

### `std-data-erasure`

GDPR Art. 17 right-to-be-forgotten queue. Tracks ErasureRequest rows through pending → grace → executed lifecycle (executed is its own flag the scan sets; status stays the viewer's) with Cancel during grace. v1.0 ships the request lifecycle UI + knob set; auto-emit of ExecuteErasure after grace lands in v1.1 (loop-with-emit gap — docs/Almadar_Std_Factories.md). Target app/ atoms then own the actual delete or piiFields scrub via an ExecuteErasure listener.

```clojure
uses DataErasure from "std/behaviors/std-data-erasure"
```

Entity: `ErasureRequest` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoadingSpinner` | none | none |
| `ErrorSpinner` | none | none |
| `LoadingText` | none | none |
| `Trash2Icon` | none | none |
| `ErasureRequestsTitle` | none | none |
| `CloseButton` | none | `CLOSE` |
| `ErasureDivider` | none | none |
| `ErrorAlert` | none | none |
| `ErasureWorkflow` | `ERASURE_REQUESTED`, `ErasureSaved`, `ErasureSaveFailed`, `ErasureLoaded`, `ErasureLoadFailed`, `OPEN`, `ExecScanLoaded`, `ExecScanFailed`, `ExecStepped`, `CLOSE`, `CANCEL_ERASURE`, `REFETCH_PAGE` | `ERASURE_REQUEST_OPENED`, `CANCEL_ERASURE`, `CLOSE`, `ErasureLoaded`, `ErasureLoadFailed`, `ErasureSaved`, `ErasureSaveFailed`, `ExecuteErasure`, `ExecScanLoaded`, `ExecScanFailed`, `ExecStepped` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoadingSpinner` | `ariaBusy` | `boolean` | Aria-busy |
| `LoadingSpinner` | `ariaCurrent` | `string` | Aria-current |
| `LoadingSpinner` | `ariaDescribedby` | `string` | Aria-describedby |
| `LoadingSpinner` | `ariaExpanded` | `boolean` | Aria-expanded |
| `LoadingSpinner` | `ariaHidden` | `boolean` | Aria-hidden |
| `LoadingSpinner` | `ariaLabel` | `string` | Aria-label |
| `LoadingSpinner` | `ariaLabelledby` | `string` | Aria-labelledby |
| `LoadingSpinner` | `ariaLive` | `string` | Aria-live |
| `LoadingSpinner` | `ariaPressed` | `string` | Aria-pressed |
| `LoadingSpinner` | `ariaSelected` | `boolean` | Aria-selected |
| `LoadingSpinner` | `className` | `string` | Class Name |
| `LoadingSpinner` | `dir` | `string` | Dir |
| `LoadingSpinner` | `enter` | `string` | Enter |
| `LoadingSpinner` | `enterDelay` | `number` | Enter Delay |
| `LoadingSpinner` | `lang` | `string` | Lang |
| `LoadingSpinner` | `overlay` | `boolean` | Overlay |
| `LoadingSpinner` | `role` | `string` | Role |
| `LoadingSpinner` | `size` | `string` | Size |
| `LoadingSpinner` | `skeleton` | `string` | Skeleton |
| `LoadingSpinner` | `tabIndex` | `number` | Tab Index |
| `ErrorSpinner` | `ariaBusy` | `boolean` | Aria-busy |
| `ErrorSpinner` | `ariaCurrent` | `string` | Aria-current |
| `ErrorSpinner` | `ariaDescribedby` | `string` | Aria-describedby |
| `ErrorSpinner` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ErrorSpinner` | `ariaHidden` | `boolean` | Aria-hidden |
| `ErrorSpinner` | `ariaLabel` | `string` | Aria-label |
| `ErrorSpinner` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ErrorSpinner` | `ariaLive` | `string` | Aria-live |
| `ErrorSpinner` | `ariaPressed` | `string` | Aria-pressed |
| `ErrorSpinner` | `ariaSelected` | `boolean` | Aria-selected |
| `ErrorSpinner` | `className` | `string` | Class Name |
| `ErrorSpinner` | `dir` | `string` | Dir |
| `ErrorSpinner` | `enter` | `string` | Enter |
| `ErrorSpinner` | `enterDelay` | `number` | Enter Delay |
| `ErrorSpinner` | `lang` | `string` | Lang |
| `ErrorSpinner` | `overlay` | `boolean` | Overlay |
| `ErrorSpinner` | `role` | `string` | Role |
| `ErrorSpinner` | `size` | `string` | Size |
| `ErrorSpinner` | `skeleton` | `string` | Skeleton |
| `ErrorSpinner` | `tabIndex` | `number` | Tab Index |
| `LoadingText` | `align` | `string` | Align |
| `LoadingText` | `ariaBusy` | `boolean` | Aria-busy |
| `LoadingText` | `ariaCurrent` | `string` | Aria-current |
| `LoadingText` | `ariaDescribedby` | `string` | Aria-describedby |
| `LoadingText` | `ariaExpanded` | `boolean` | Aria-expanded |
| `LoadingText` | `ariaHidden` | `boolean` | Aria-hidden |
| `LoadingText` | `ariaLabel` | `string` | Aria-label |
| `LoadingText` | `ariaLabelledby` | `string` | Aria-labelledby |
| `LoadingText` | `ariaLive` | `string` | Aria-live |
| `LoadingText` | `ariaPressed` | `string` | Aria-pressed |
| `LoadingText` | `ariaSelected` | `boolean` | Aria-selected |
| `LoadingText` | `asProp` | `string` | As |
| `LoadingText` | `children` | `node` | Children |
| `LoadingText` | `className` | `string` | Class Name |
| `LoadingText` | `color` | `string` | Color |
| `LoadingText` | `content` | `node` | Content |
| `LoadingText` | `dir` | `string` | Dir |
| `LoadingText` | `enter` | `string` | Enter |
| `LoadingText` | `enterDelay` | `number` | Enter Delay |
| `LoadingText` | `format` | `string` | Format |
| `LoadingText` | `lang` | `string` | Lang |
| `LoadingText` | `level` | `number` | Level |
| `LoadingText` | `overflow` | `string` | Overflow |
| `LoadingText` | `role` | `string` | Role |
| `LoadingText` | `size` | `string` | Size |
| `LoadingText` | `skeleton` | `string` | Skeleton |
| `LoadingText` | `style` | `Map<string,string>` | Style |
| `LoadingText` | `tabIndex` | `number` | Tab Index |
| `LoadingText` | `truncate` | `boolean` | Truncate |
| `LoadingText` | `variant` | `string` | Variant |
| `LoadingText` | `weight` | `string` | Weight |
| `Trash2Icon` | `animation` | `string` | Animation |
| `Trash2Icon` | `ariaBusy` | `boolean` | Aria-busy |
| `Trash2Icon` | `ariaCurrent` | `string` | Aria-current |
| `Trash2Icon` | `ariaDescribedby` | `string` | Aria-describedby |
| `Trash2Icon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `Trash2Icon` | `ariaHidden` | `boolean` | Aria-hidden |
| `Trash2Icon` | `ariaLabel` | `string` | Aria-label |
| `Trash2Icon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `Trash2Icon` | `ariaLive` | `string` | Aria-live |
| `Trash2Icon` | `ariaPressed` | `string` | Aria-pressed |
| `Trash2Icon` | `ariaSelected` | `boolean` | Aria-selected |
| `Trash2Icon` | `className` | `string` | Class Name |
| `Trash2Icon` | `color` | `string` | Color |
| `Trash2Icon` | `dir` | `string` | Dir |
| `Trash2Icon` | `enter` | `string` | Enter |
| `Trash2Icon` | `enterDelay` | `number` | Enter Delay |
| `Trash2Icon` | `icon` | `icon` | Icon |
| `Trash2Icon` | `lang` | `string` | Lang |
| `Trash2Icon` | `name` | `string` | Name |
| `Trash2Icon` | `role` | `string` | Role |
| `Trash2Icon` | `size` | `string` | Size |
| `Trash2Icon` | `skeleton` | `string` | Skeleton |
| `Trash2Icon` | `strokeWidth` | `number` | Stroke Width |
| `Trash2Icon` | `style` | `Map<string,string>` | Style |
| `Trash2Icon` | `tabIndex` | `number` | Tab Index |
| `ErasureRequestsTitle` | `align` | `string` | Align |
| `ErasureRequestsTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `ErasureRequestsTitle` | `ariaCurrent` | `string` | Aria-current |
| `ErasureRequestsTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `ErasureRequestsTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ErasureRequestsTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `ErasureRequestsTitle` | `ariaLabel` | `string` | Aria-label |
| `ErasureRequestsTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ErasureRequestsTitle` | `ariaLive` | `string` | Aria-live |
| `ErasureRequestsTitle` | `ariaPressed` | `string` | Aria-pressed |
| `ErasureRequestsTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `ErasureRequestsTitle` | `asProp` | `string` | As |
| `ErasureRequestsTitle` | `children` | `node` | Children |
| `ErasureRequestsTitle` | `className` | `string` | Class Name |
| `ErasureRequestsTitle` | `color` | `string` | Color |
| `ErasureRequestsTitle` | `content` | `node` | Content |
| `ErasureRequestsTitle` | `dir` | `string` | Dir |
| `ErasureRequestsTitle` | `enter` | `string` | Enter |
| `ErasureRequestsTitle` | `enterDelay` | `number` | Enter Delay |
| `ErasureRequestsTitle` | `format` | `string` | Format |
| `ErasureRequestsTitle` | `lang` | `string` | Lang |
| `ErasureRequestsTitle` | `level` | `number` | Level |
| `ErasureRequestsTitle` | `overflow` | `string` | Overflow |
| `ErasureRequestsTitle` | `role` | `string` | Role |
| `ErasureRequestsTitle` | `size` | `string` | Size |
| `ErasureRequestsTitle` | `skeleton` | `string` | Skeleton |
| `ErasureRequestsTitle` | `style` | `Map<string,string>` | Style |
| `ErasureRequestsTitle` | `tabIndex` | `number` | Tab Index |
| `ErasureRequestsTitle` | `truncate` | `boolean` | Truncate |
| `ErasureRequestsTitle` | `variant` | `string` | Variant |
| `ErasureRequestsTitle` | `weight` | `string` | Weight |
| `CloseButton` | `action` | `event` | Action |
| `CloseButton` | `actionPayload` | `ClosePayload` | Action Payload |
| `CloseButton` | `ariaBusy` | `boolean` | Aria-busy |
| `CloseButton` | `ariaCurrent` | `string` | Aria-current |
| `CloseButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `CloseButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CloseButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `CloseButton` | `ariaLabel` | `string` | Aria-label |
| `CloseButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CloseButton` | `ariaLive` | `string` | Aria-live |
| `CloseButton` | `ariaPressed` | `string` | Aria-pressed |
| `CloseButton` | `ariaSelected` | `boolean` | Aria-selected |
| `CloseButton` | `className` | `string` | Class Name |
| `CloseButton` | `dir` | `string` | Dir |
| `CloseButton` | `disabled` | `boolean` | Disabled |
| `CloseButton` | `enter` | `string` | Enter |
| `CloseButton` | `enterDelay` | `number` | Enter Delay |
| `CloseButton` | `href` | `string` | Href |
| `CloseButton` | `htmlType` | `string` | HTML Type |
| `CloseButton` | `icon` | `icon` | Icon |
| `CloseButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `CloseButton` | `iconRight` | `icon` | Icon Right |
| `CloseButton` | `isLoading` | `boolean` | Is Loading |
| `CloseButton` | `label` | `string` | Label |
| `CloseButton` | `lang` | `string` | Lang |
| `CloseButton` | `role` | `string` | Role |
| `CloseButton` | `size` | `string` | Size |
| `CloseButton` | `skeleton` | `string` | Skeleton |
| `CloseButton` | `tabIndex` | `number` | Tab Index |
| `CloseButton` | `variant` | `string` | Variant |
| `ErasureDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `ErasureDivider` | `ariaCurrent` | `string` | Aria-current |
| `ErasureDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `ErasureDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ErasureDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `ErasureDivider` | `ariaLabel` | `string` | Aria-label |
| `ErasureDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ErasureDivider` | `ariaLive` | `string` | Aria-live |
| `ErasureDivider` | `ariaPressed` | `string` | Aria-pressed |
| `ErasureDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `ErasureDivider` | `className` | `string` | Class Name |
| `ErasureDivider` | `dir` | `string` | Dir |
| `ErasureDivider` | `enter` | `string` | Enter |
| `ErasureDivider` | `enterDelay` | `number` | Enter Delay |
| `ErasureDivider` | `label` | `string` | Label |
| `ErasureDivider` | `lang` | `string` | Lang |
| `ErasureDivider` | `orientation` | `string` | Orientation |
| `ErasureDivider` | `role` | `string` | Role |
| `ErasureDivider` | `skeleton` | `string` | Skeleton |
| `ErasureDivider` | `tabIndex` | `number` | Tab Index |
| `ErasureDivider` | `variant` | `string` | Variant |
| `ErrorAlert` | `actions` | `node` | Actions |
| `ErrorAlert` | `ariaBusy` | `boolean` | Aria-busy |
| `ErrorAlert` | `ariaCurrent` | `string` | Aria-current |
| `ErrorAlert` | `ariaDescribedby` | `string` | Aria-describedby |
| `ErrorAlert` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ErrorAlert` | `ariaHidden` | `boolean` | Aria-hidden |
| `ErrorAlert` | `ariaLabel` | `string` | Aria-label |
| `ErrorAlert` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ErrorAlert` | `ariaLive` | `string` | Aria-live |
| `ErrorAlert` | `ariaPressed` | `string` | Aria-pressed |
| `ErrorAlert` | `ariaSelected` | `boolean` | Aria-selected |
| `ErrorAlert` | `children` | `node` | Children |
| `ErrorAlert` | `className` | `string` | Class Name |
| `ErrorAlert` | `dir` | `string` | Dir |
| `ErrorAlert` | `dismissEvent` | `event` | Dismiss Event |
| `ErrorAlert` | `dismissible` | `boolean` | Dismissible |
| `ErrorAlert` | `enter` | `string` | Enter |
| `ErrorAlert` | `enterDelay` | `number` | Enter Delay |
| `ErrorAlert` | `icon` | `icon` | Icon |
| `ErrorAlert` | `lang` | `string` | Lang |
| `ErrorAlert` | `message` | `string` | Message |
| `ErrorAlert` | `onClose` | `event` | On Close |
| `ErrorAlert` | `onDismiss` | `event` | On Dismiss |
| `ErrorAlert` | `role` | `string` | Role |
| `ErrorAlert` | `skeleton` | `string` | Skeleton |
| `ErrorAlert` | `tabIndex` | `number` | Tab Index |
| `ErrorAlert` | `title` | `string` | Title |
| `ErrorAlert` | `variant` | `string` | Variant |
| `ErasureWorkflow` | `batchSize` | `number` | Requests per execution read |
| `ErasureWorkflow` | `enabled` | `boolean` | Allow data erasure (GDPR) |
| `ErasureWorkflow` | `itemActions` | `[ItemAction]` | Row actions |
| `ErasureWorkflow` | `pageSize` | `number` | How many requests per page? |
| `ErasureWorkflow` | `reviewSlot` | `slot` | Review slot |
| `ErasureWorkflow` | `rowOpenEvent` | `event` | On row click |
| `ErasureWorkflow` | `tableLook` | `string` | Erasure queue table style |
| `ErasureWorkflow` | `targetEntity` | `string` | Target entity |
| `ErasureWorkflow` | `viewerRole` | `string` | Viewer's role |

### `std-dev-persona-picker`

the in-app way to sign in as a development persona. On start it asks std-dev-personas (composed here, rebound to the app's identity entity) for the personas and lists them by name as buttons; picking one asks for that persona's session from the development issuer and signs the session in with its idToken through the server (TOKEN_SIGN_IN_REQUESTED { token } to the composed std-dev-personas, which verifies it through std-bearer-verify against the issuer's keys and then identity/sign-in), then shows who is signed in. When the personas are refused (ALMADAR_DEV_ISSUER does not name the development issuer, so a deployment lists nobody), unreadable or none, it shows the empty state with the reason; a refused or failed sign-in shows its error with a retry. Every text is config. The picker's PersonaEvents instance of std-dev-personas is also the program's handler of the personas and persona-sign-in hooks, so a program mounts either this atom or std-identity's DevPersonas, never both. The sign-in token is the development issuer's idToken; this dev-only path is the one exception to tokens-never-in-payloads. The page is /dev/personas. An importing program restates the env and net.

```clojure
uses DevPersonaPicker from "std/behaviors/std-dev-persona-picker"
```

Entity: `DevPersonaRow` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PersonaEvents` | `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_RESOLVED`, `AUTO_ROWS_FAILED`, `PERSONA_ACT_AS`, `ACT_HOST`, `ACT_HOST_FAILED`, `TOKEN_SIGN_IN_REQUESTED`, `PERSONA_VERIFY`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `BEARER_OK`, `BEARER_NO`, `PERSONA_BOUND`, `PERSONA_UNBOUND`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `PERSONAS_REQUESTED`, `PERSONAS_CALLED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `PERSONA_SIGN_IN_REQUESTED`, `SIGN_IN_CALLED`, `SIGN_IN_HOST`, `SIGN_IN_ROW`, `SIGN_IN_ROW_MISSED`, `SIGN_IN_FAILED`, `PERSONA_REPLIED`, `ISSUER_REPLIED`, `ISSUER_UNREACHED` | `PERSONAS_CALLED`, `SIGN_IN_CALLED`, `PERSONAS_ANSWERED`, `PERSONA_SIGN_IN_ANSWERED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `SIGN_IN_HOST`, `DP_POST`, `SIGN_IN_ROW`, `SIGN_IN_ROW_MISSED`, `ISSUER_REPLIED`, `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_ROWS_FAILED`, `AUTO_RESOLVED`, `ACT_HOST`, `ACT_HOST_FAILED`, `PERSONA_BEARER`, `PERSONA_VERIFY_ASK`, `PERSONA_VERIFIED`, `PERSONA_REFUSED`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `SIGN_IN_FAILED` |
| `PersonaBinding` | `PERSONA_BEARER_PRESENT`, `BEARER_VERIFIED`, `ANONYMOUS_SEEN`, `REFUSED_SEEN`, `KEY_SEEN`, `SIGN_OUT_ASKED`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `CLAIM_LOOKUP`, `INVITE_LOOKED_UP`, `INVITE_LOOKUP_FAILED`, `INVITE_CLAIMED`, `INVITE_RETIRE_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` | `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `BEARER_VERIFY`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `SIGN_OUT_ASKED`, `INVITE_LEFT_BEHIND`, `CLAIM_LOOKUP`, `INVITE_LOOKED_UP`, `INVITE_LOOKUP_FAILED`, `INVITE_CLAIMED`, `INVITE_RETIRE_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` |
| `PersonaHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PersonaHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PersonaBearer` | `BEARER_VERIFY`, `BEARER_KEYS_GIVEN`, `API_KEY_VERIFIED`, `API_KEY_REFUSED`, `BEARER_CHECK`, `BEARER_FAILED`, `TOKEN_VERIFIED` | `BEARER_VERIFIED`, `BEARER_KEY_VERIFIED`, `BEARER_ANONYMOUS`, `BEARER_REFUSED`, `BEARER_CHECK`, `TOKEN_VERIFIED`, `BEARER_FAILED`, `VERIFY_KEY`, `BEARER_KEYS_ASK` |
| `PersonaBearerKeys` | `SETTINGS_READ`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `SETTINGS_CHECK`, `BEARER_KEYS_ASK`, `HELD_DRAIN`, `KEYS_ANSWER`, `JWKS_RAW`, `JWKS_REPLIED`, `JWKS_UNREACHABLE`, `X509_PARSED`, `X509_REFUSED` | `BEARER_KEYS_GIVEN`, `BEARER_KEYS_ASK`, `HELD_DRAIN`, `KEYS_ANSWER`, `X509_PARSE`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `SETTINGS_READ`, `SETTINGS_CHECK`, `BV_GET`, `JWKS_REPLIED` |
| `PersonaKeys` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PersonaKeysFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PersonaPicker` | `LIST_ANSWERED`, `LIST_READ`, `LIST_REFUSED`, `PERSONA_PICKED`, `SIGN_IN_ANSWERED`, `SIGNED_IN`, `SIGN_IN_REFUSED`, `SWITCH_PERSONA`, `RETRY` | `PERSONAS_REQUESTED`, `PERSONA_SIGN_IN_REQUESTED`, `LIST_READ`, `TOKEN_SIGN_IN_REQUESTED`, `LIST_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PersonaEvents` | `autoSignIn` | `string` | Auto sign-in persona |
| `PersonaEvents` | `issuer` | `string` | Development issuer |
| `PersonaEvents` | `issuerApp` | `string` | Issuer app |
| `PersonaEvents` | `keySeparator` | `string` | Call key separator |
| `PersonaEvents` | `maxRows` | `number` | Personas listed |
| `PersonaEvents` | `personaPath` | `string` | Persona sign-in path |
| `PersonaBinding` | `claimInvites` | `boolean` | Sign in by invitation |
| `PersonaBinding` | `createIdentity` | `boolean` | Create the first identity row |
| `PersonaBinding` | `createRole` | `string` | Role of a first identity row |
| `PersonaBinding` | `createRoles` | `[std-identity-binding::CreateRoleRule]` | Roles of a first identity row by email domain |
| `PersonaBinding` | `identityEntity` | `entity` | Identity entity |
| `PersonaBinding` | `publicDomainWaiver` | `string` | Public-domain admin waiver |
| `PersonaHttp` | `alpn` | `[string]` | ALPN |
| `PersonaHttp` | `bodyMethods` | `[string]` | Body methods |
| `PersonaHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PersonaHttp` | `credential` | `secret` | Credential |
| `PersonaHttp` | `credentialEncode` | `string` | Credential encode |
| `PersonaHttp` | `credentialHeader` | `string` | Credential header |
| `PersonaHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PersonaHttp` | `credentialIn` | `string` | Credential placement |
| `PersonaHttp` | `credentialName` | `string` | Credential name |
| `PersonaHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PersonaHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PersonaHttp` | `credentialScope` | `string` | Credential scope |
| `PersonaHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PersonaHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PersonaHttp` | `hexDigits` | `string` | Hex digits |
| `PersonaHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PersonaHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PersonaHttp` | `lengthPattern` | `string` | Content length |
| `PersonaHttp` | `maxBody` | `number` | Largest body |
| `PersonaHttp` | `maxHead` | `number` | Largest head |
| `PersonaHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PersonaHttp` | `pool` | `string` | Connection pool |
| `PersonaHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PersonaHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PersonaHttp` | `recvBytes` | `number` | Read size |
| `PersonaHttp` | `serverName` | `string` | Server name |
| `PersonaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PersonaHttp` | `statusLinePattern` | `string` | Status line |
| `PersonaHttp` | `stepOwner` | `string` |  |
| `PersonaHttp` | `streams` | `[string]` | Streams |
| `PersonaHttp` | `targetPattern` | `string` | Target |
| `PersonaHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PersonaHttp` | `tokenPattern` | `string` | Token |
| `PersonaHttp` | `valuePattern` | `string` | Header value |
| `PersonaBearer` | `allowedTenants` | `[string]` | Allowed tenants |
| `PersonaBearer` | `clockSkewSeconds` | `number` | Clock skew (s) |
| `PersonaBearer` | `epoch` | `instant` |  |
| `PersonaBearer` | `keyPrefix` | `string` | API key prefix |
| `PersonaBearer` | `refuseFutureIssue` | `boolean` | Refuse a future iat |
| `PersonaBearer` | `requireAuthTime` | `boolean` | Require auth_time |
| `PersonaBearerKeys` | `audience` | `string` | Audience |
| `PersonaBearerKeys` | `audiences` | `[string]` | Further audiences |
| `PersonaBearerKeys` | `issuer` | `string` | Issuer |
| `PersonaBearerKeys` | `issuerFromEnv` | `boolean` | Issuer from environment |
| `PersonaBearerKeys` | `jwksMethod` | `string` | JWKS method |
| `PersonaBearerKeys` | `jwksPath` | `string` | JWKS path |
| `PersonaBearerKeys` | `keysFormat` | `string` | Key document format |
| `PersonaBearerKeys` | `keysMaxAgeSeconds` | `number` | Key cache time |
| `PersonaBearerKeys` | `maxQueue` | `number` | Waiting bound |
| `PersonaKeys` | `alpn` | `[string]` | ALPN |
| `PersonaKeys` | `bodyMethods` | `[string]` | Body methods |
| `PersonaKeys` | `chunkSizePattern` | `string` | Chunk size |
| `PersonaKeys` | `credential` | `secret` | Credential |
| `PersonaKeys` | `credentialEncode` | `string` | Credential encode |
| `PersonaKeys` | `credentialHeader` | `string` | Credential header |
| `PersonaKeys` | `credentialHeaders` | `[string]` | Credential headers |
| `PersonaKeys` | `credentialIn` | `string` | Credential placement |
| `PersonaKeys` | `credentialName` | `string` | Credential name |
| `PersonaKeys` | `credentialOptional` | `boolean` | Credential optional |
| `PersonaKeys` | `credentialPrefix` | `string` | Credential prefix |
| `PersonaKeys` | `credentialScope` | `string` | Credential scope |
| `PersonaKeys` | `dynamicHost` | `boolean` | Dynamic host |
| `PersonaKeys` | `framingHeaders` | `[string]` | Framing headers |
| `PersonaKeys` | `hexDigits` | `string` | Hex digits |
| `PersonaKeys` | `host` | `std-http-client::HttpHostPart` | Host |
| `PersonaKeys` | `keepAlive` | `boolean` | Keep the connection |
| `PersonaKeys` | `lengthPattern` | `string` | Content length |
| `PersonaKeys` | `maxBody` | `number` | Largest body |
| `PersonaKeys` | `maxHead` | `number` | Largest head |
| `PersonaKeys` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PersonaKeys` | `pool` | `string` | Connection pool |
| `PersonaKeys` | `poolUses` | `number` | Calls per pooled socket |
| `PersonaKeys` | `port` | `std-http-client::HttpPortPart` | Port |
| `PersonaKeys` | `recvBytes` | `number` | Read size |
| `PersonaKeys` | `serverName` | `string` | Server name |
| `PersonaKeys` | `signatureHeaders` | `[string]` | Signature headers |
| `PersonaKeys` | `statusLinePattern` | `string` | Status line |
| `PersonaKeys` | `stepOwner` | `string` |  |
| `PersonaKeys` | `streams` | `[string]` | Streams |
| `PersonaKeys` | `targetPattern` | `string` | Target |
| `PersonaKeys` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PersonaKeys` | `tokenPattern` | `string` | Token |
| `PersonaKeys` | `valuePattern` | `string` | Header value |
| `PersonaPicker` | `emptyContent` | `render-ui` | Empty body |
| `PersonaPicker` | `emptyTitle` | `string` | Empty title |
| `PersonaPicker` | `failedContent` | `render-ui` | Failure body |
| `PersonaPicker` | `failedTitle` | `string` | Failure title |
| `PersonaPicker` | `listContent` | `render-ui` | Persona list body |
| `PersonaPicker` | `loadingContent` | `render-ui` | Loading body |
| `PersonaPicker` | `loadingText` | `string` | Loading text |
| `PersonaPicker` | `noneText` | `string` | No personas text |
| `PersonaPicker` | `refusedText` | `string` | Refused text |
| `PersonaPicker` | `retryLabel` | `string` | Retry label |
| `PersonaPicker` | `signedInContent` | `render-ui` | Signed-in body |
| `PersonaPicker` | `signedInText` | `string` | Signed-in text |
| `PersonaPicker` | `signingContent` | `render-ui` | Signing-in body |
| `PersonaPicker` | `signingText` | `string` | Signing-in text |
| `PersonaPicker` | `switchLabel` | `string` | Switch label |
| `PersonaPicker` | `title` | `string` | Title |
| `PersonaPicker` | `unreadableText` | `string` | Unreadable text |

### `std-dev-personas`

sign in as a development persona through the development issuer (a std-auth-issuer with its personas knob on, almadar-auth-dev on the local box). Compose it with linkedEntity set to the app's identity entity: its rows are the personas. POST /api/hooks/personas answers 200 { success, personas, source } (every row with a non-empty id; source identity-entity, or none when there are no rows). POST /api/hooks/persona-sign-in with { id } asks the issuer's persona-sign-in hook for a session of that row (uid = the row id, app = the app knob) and answers 200 { success, idToken, refreshToken, expiresIn, issuer }, a session the page signs in with as with any sign-in of that issuer. A composed client may also ask by event (PERSONAS_REQUESTED, PERSONA_SIGN_IN_REQUESTED { id }) and read the same answers (PERSONAS_ANSWERED, PERSONA_SIGN_IN_ANSWERED); this dev-only path is the one exception to tokens-never-in-payloads. Both answer 404 unless the environment variable ALMADAR_DEV_ISSUER equals the issuer knob, so a deployment, which never sets it, lists and signs in nobody; a body without an id is 400, an unknown id 404, an issuer refusal or an unreachable issuer 500. The issuer calls go through the composed std-http-client trait PersonaHttp (the issuerHost and issuerPort knobs, plain TCP; the orbital grants auth-dev.localhost:8088, and a program that moves the issuer restates its net grant). A persona sign-in (PERSONA_ACT_AS { persona, clientId? }, TOKEN_SIGN_IN_REQUESTED { token, clientId? }, autoSignIn) is one ask to the composed std-identity-binding trait PersonaBinding (docs/Almadar_Orbital_Core.md §11): the binder signs the clientId's session in, or with no clientId the session the step runs in; this atom answers the binder's verify ask, after reading ALMADAR_DEV_ISSUER, through the composed std-bearer-verify trait PersonaBearer, which checks the ES256 signature against the issuer's JWKS (jwksPath, POST) and the issuer and app as iss and aud. The sign-in ask to PersonaBinding is its own keyed row (bind-<requestId>, std-identity-binding), routed by the listens of PersonaBinding with per.

```clojure
uses DevPersonas from "std/behaviors/std-dev-personas"
```

Entity: `DevPersona` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PersonaHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PersonaHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PersonaKeysFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PersonaKeys` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PersonaBearer` | `BEARER_VERIFY`, `BEARER_KEYS_GIVEN`, `API_KEY_VERIFIED`, `API_KEY_REFUSED`, `BEARER_CHECK`, `BEARER_FAILED`, `TOKEN_VERIFIED` | `BEARER_VERIFIED`, `BEARER_KEY_VERIFIED`, `BEARER_ANONYMOUS`, `BEARER_REFUSED`, `BEARER_CHECK`, `TOKEN_VERIFIED`, `BEARER_FAILED`, `VERIFY_KEY`, `BEARER_KEYS_ASK` |
| `PersonaBearerKeys` | `SETTINGS_READ`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `SETTINGS_CHECK`, `BEARER_KEYS_ASK`, `HELD_DRAIN`, `KEYS_ANSWER`, `JWKS_RAW`, `JWKS_REPLIED`, `JWKS_UNREACHABLE`, `X509_PARSED`, `X509_REFUSED` | `BEARER_KEYS_GIVEN`, `BEARER_KEYS_ASK`, `HELD_DRAIN`, `KEYS_ANSWER`, `X509_PARSE`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `SETTINGS_READ`, `SETTINGS_CHECK`, `BV_GET`, `JWKS_REPLIED` |
| `PersonaBinding` | `BINDER_BOUND`, `BINDER_REFUSED`, `BINDER_ANONYMOUS`, `BINDER_VERIFY_ASKED` | `IDENTITY_BOUND`, `IDENTITY_REFUSED`, `IDENTITY_ANONYMOUS`, `BEARER_VERIFY` |
| `DevPersonas` | `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_RESOLVED`, `AUTO_ROWS_FAILED`, `PERSONA_ACT_AS`, `ACT_HOST`, `ACT_HOST_FAILED`, `TOKEN_SIGN_IN_REQUESTED`, `PERSONA_VERIFY`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `BEARER_OK`, `BEARER_NO`, `PERSONA_BOUND`, `PERSONA_UNBOUND`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `PERSONAS_REQUESTED`, `PERSONAS_CALLED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `PERSONA_SIGN_IN_REQUESTED`, `SIGN_IN_CALLED`, `SIGN_IN_HOST`, `SIGN_IN_ROW`, `SIGN_IN_ROW_MISSED`, `SIGN_IN_FAILED`, `PERSONA_REPLIED`, `ISSUER_REPLIED`, `ISSUER_UNREACHED` | `PERSONAS_CALLED`, `SIGN_IN_CALLED`, `PERSONAS_ANSWERED`, `PERSONA_SIGN_IN_ANSWERED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `SIGN_IN_HOST`, `DP_POST`, `SIGN_IN_ROW`, `SIGN_IN_ROW_MISSED`, `ISSUER_REPLIED`, `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_ROWS_FAILED`, `AUTO_RESOLVED`, `ACT_HOST`, `ACT_HOST_FAILED`, `PERSONA_BEARER`, `PERSONA_VERIFY_ASK`, `PERSONA_VERIFIED`, `PERSONA_REFUSED`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `SIGN_IN_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PersonaHttp` | `alpn` | `[string]` | ALPN |
| `PersonaHttp` | `bodyMethods` | `[string]` | Body methods |
| `PersonaHttp` | `chunkSizePattern` | `string` | Chunk size |
| `PersonaHttp` | `credential` | `secret` | Credential |
| `PersonaHttp` | `credentialEncode` | `string` | Credential encode |
| `PersonaHttp` | `credentialHeader` | `string` | Credential header |
| `PersonaHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `PersonaHttp` | `credentialIn` | `string` | Credential placement |
| `PersonaHttp` | `credentialName` | `string` | Credential name |
| `PersonaHttp` | `credentialOptional` | `boolean` | Credential optional |
| `PersonaHttp` | `credentialPrefix` | `string` | Credential prefix |
| `PersonaHttp` | `credentialScope` | `string` | Credential scope |
| `PersonaHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `PersonaHttp` | `framingHeaders` | `[string]` | Framing headers |
| `PersonaHttp` | `hexDigits` | `string` | Hex digits |
| `PersonaHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `PersonaHttp` | `keepAlive` | `boolean` | Keep the connection |
| `PersonaHttp` | `lengthPattern` | `string` | Content length |
| `PersonaHttp` | `maxBody` | `number` | Largest body |
| `PersonaHttp` | `maxHead` | `number` | Largest head |
| `PersonaHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PersonaHttp` | `pool` | `string` | Connection pool |
| `PersonaHttp` | `poolUses` | `number` | Calls per pooled socket |
| `PersonaHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `PersonaHttp` | `recvBytes` | `number` | Read size |
| `PersonaHttp` | `serverName` | `string` | Server name |
| `PersonaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PersonaHttp` | `statusLinePattern` | `string` | Status line |
| `PersonaHttp` | `stepOwner` | `string` |  |
| `PersonaHttp` | `streams` | `[string]` | Streams |
| `PersonaHttp` | `targetPattern` | `string` | Target |
| `PersonaHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PersonaHttp` | `tokenPattern` | `string` | Token |
| `PersonaHttp` | `valuePattern` | `string` | Header value |
| `PersonaKeys` | `alpn` | `[string]` | ALPN |
| `PersonaKeys` | `bodyMethods` | `[string]` | Body methods |
| `PersonaKeys` | `chunkSizePattern` | `string` | Chunk size |
| `PersonaKeys` | `credential` | `secret` | Credential |
| `PersonaKeys` | `credentialEncode` | `string` | Credential encode |
| `PersonaKeys` | `credentialHeader` | `string` | Credential header |
| `PersonaKeys` | `credentialHeaders` | `[string]` | Credential headers |
| `PersonaKeys` | `credentialIn` | `string` | Credential placement |
| `PersonaKeys` | `credentialName` | `string` | Credential name |
| `PersonaKeys` | `credentialOptional` | `boolean` | Credential optional |
| `PersonaKeys` | `credentialPrefix` | `string` | Credential prefix |
| `PersonaKeys` | `credentialScope` | `string` | Credential scope |
| `PersonaKeys` | `dynamicHost` | `boolean` | Dynamic host |
| `PersonaKeys` | `framingHeaders` | `[string]` | Framing headers |
| `PersonaKeys` | `hexDigits` | `string` | Hex digits |
| `PersonaKeys` | `host` | `std-http-client::HttpHostPart` | Host |
| `PersonaKeys` | `keepAlive` | `boolean` | Keep the connection |
| `PersonaKeys` | `lengthPattern` | `string` | Content length |
| `PersonaKeys` | `maxBody` | `number` | Largest body |
| `PersonaKeys` | `maxHead` | `number` | Largest head |
| `PersonaKeys` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `PersonaKeys` | `pool` | `string` | Connection pool |
| `PersonaKeys` | `poolUses` | `number` | Calls per pooled socket |
| `PersonaKeys` | `port` | `std-http-client::HttpPortPart` | Port |
| `PersonaKeys` | `recvBytes` | `number` | Read size |
| `PersonaKeys` | `serverName` | `string` | Server name |
| `PersonaKeys` | `signatureHeaders` | `[string]` | Signature headers |
| `PersonaKeys` | `statusLinePattern` | `string` | Status line |
| `PersonaKeys` | `stepOwner` | `string` |  |
| `PersonaKeys` | `streams` | `[string]` | Streams |
| `PersonaKeys` | `targetPattern` | `string` | Target |
| `PersonaKeys` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `PersonaKeys` | `tokenPattern` | `string` | Token |
| `PersonaKeys` | `valuePattern` | `string` | Header value |
| `PersonaBearer` | `allowedTenants` | `[string]` | Allowed tenants |
| `PersonaBearer` | `clockSkewSeconds` | `number` | Clock skew (s) |
| `PersonaBearer` | `epoch` | `instant` |  |
| `PersonaBearer` | `keyPrefix` | `string` | API key prefix |
| `PersonaBearer` | `refuseFutureIssue` | `boolean` | Refuse a future iat |
| `PersonaBearer` | `requireAuthTime` | `boolean` | Require auth_time |
| `PersonaBearerKeys` | `audience` | `string` | Audience |
| `PersonaBearerKeys` | `audiences` | `[string]` | Further audiences |
| `PersonaBearerKeys` | `issuer` | `string` | Issuer |
| `PersonaBearerKeys` | `issuerFromEnv` | `boolean` | Issuer from environment |
| `PersonaBearerKeys` | `jwksMethod` | `string` | JWKS method |
| `PersonaBearerKeys` | `jwksPath` | `string` | JWKS path |
| `PersonaBearerKeys` | `keysFormat` | `string` | Key document format |
| `PersonaBearerKeys` | `keysMaxAgeSeconds` | `number` | Key cache time |
| `PersonaBearerKeys` | `maxQueue` | `number` | Waiting bound |
| `DevPersonas` | `autoSignIn` | `string` | Auto sign-in persona |
| `DevPersonas` | `issuer` | `string` | Development issuer |
| `DevPersonas` | `issuerApp` | `string` | Issuer app |
| `DevPersonas` | `keySeparator` | `string` | Call key separator |
| `DevPersonas` | `maxRows` | `number` | Personas listed |
| `DevPersonas` | `personaPath` | `string` | Persona sign-in path |

### `std-identity`

the people who sign in to an app (name, email, role) and an Account page that shows the signed-in person their own details. In development (ALMADAR_DEV_ISSUER naming the development issuer, almadar-auth-dev on the local box) the rows are the dev personas, listed and signed in through std-dev-personas at the hooks personas and persona-sign-in; an importing program restates the inbound line; the env and net grants travel with the orbital. The one shared identity every app imports under its own noun: Customer, Member, Student, Patient.

```clojure
uses Identity from "std/behaviors/std-identity"
```

```clojure
uses IdentityBinding from "std/behaviors/std-identity-binding"
```

Entity: `IdentityAsk` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `IdentityBinder` | `BEARER_PRESENT`, `BEARER_VERIFIED`, `ANONYMOUS_SEEN`, `REFUSED_SEEN`, `KEY_SEEN`, `SIGN_OUT_ASKED`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `CLAIM_LOOKUP`, `INVITE_LOOKED_UP`, `INVITE_LOOKUP_FAILED`, `INVITE_CLAIMED`, `INVITE_RETIRE_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` | `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `BEARER_VERIFY`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `SIGN_OUT_ASKED`, `INVITE_LEFT_BEHIND`, `CLAIM_LOOKUP`, `INVITE_LOOKED_UP`, `INVITE_LOOKUP_FAILED`, `INVITE_CLAIMED`, `INVITE_RETIRE_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `IdentityBinder` | `claimInvites` | `boolean` | Sign in by invitation |
| `IdentityBinder` | `createIdentity` | `boolean` | Create the first identity row |
| `IdentityBinder` | `createRole` | `string` | Role of a first identity row |
| `IdentityBinder` | `createRoles` | `[CreateRoleRule]` | Roles of a first identity row by email domain |
| `IdentityBinder` | `identityEntity` | `entity` | Identity entity |
| `IdentityBinder` | `publicDomainWaiver` | `string` | Public-domain admin waiver |

### `std-oauth`

OAuth 2 / OpenID Connect authorization-code flow with PKCE for Google, GitHub and Auth0. OAUTH_AUTHORIZE discovers the issuer (std-http-client), draws the state and PKCE verifier, builds the authorization URL in .lolo, keeps the pending grant in an owner-scoped OAuthGrant row and answers OAUTH_AUTHORIZED { authUrl, state, code }. OAUTH_CONNECT takes the grant once and asks the host credential store to exchange the callback code (credential-connect): the store holds the tokens for the signed-in viewer, so no token, verifier or vendor body ever reaches program state, an event or the journal; only the OAuthConnection row (account, avatar, scopes, connectedAt) is kept. OAUTH_REFRESH asks the store to refresh the held credential, OAUTH_USERINFO and OAUTH_REVOKE ride the viewer's held credential as a user-scoped secret segment, OAUTH_CONNECTION and OAUTH_DISCONNECT read and drop the connection. A host whose store cannot connect answers unavailable, which is OAUTH_CONNECT_ERROR with code NOT_CONFIGURED. Every failure answers the action's OAUTH_<ACTION>_ERROR ({code, message}); no token, verifier or vendor body reaches a failure.

```clojure
uses Oauth from "std/behaviors/std-oauth"
```

```clojure
uses OpaqueToken from "std/behaviors/std-opaque-token"
```

```clojure
uses PermissionMatrix from "std/behaviors/std-permission-matrix"
```

```clojure
uses RowAccessControl from "std/behaviors/std-row-access-control"
```

Entity: `RowAccessGateView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RowAccessGate` | `RowsLoaded` | `RowsFiltered` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RowAccessGate` | `enabled` | `boolean` | Restrict who sees records |
| `RowAccessGate` | `ownerField` | `field` | Owner field |
| `RowAccessGate` | `rowEntity` | `entity` | Row entity |
| `RowAccessGate` | `visibleRoles` | `[string]` | Allowed roles |

---

← [Networking](../../reference/behaviors/net.md) · [Codecs](../../reference/behaviors/codec.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/auth)
