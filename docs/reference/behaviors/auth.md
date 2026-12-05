<!-- Generated from the Orb site docs (/docs/reference/behaviors/auth) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Authentication

13 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-api-key-verifier`

decides whether a presented bearer is a live API key. VERIFY_KEY { requestId, token } (answers echo requestId; concurrent bearers queue FIFO) refuses a bearer without the key prefix (not-a-key), hashes the rest with scrypt (N 16384, r 8, p 1, 32 bytes, hex) over the salt credential exactly as std-api-keys minted it, and looks the row up by that hash: no row is unknown, a revoked row revoked, a row with an expiresAt that is not after now expired. A salt that is missing or not non-empty hex refuses salt. A live key answers API_KEY_VERIFIED { owner, claims }: the row's owner acts, and claims is the row's remaining fields (everything but id, owner, revoked, expiresAt) as name/value pairs. A row that names no owner refuses lookup. The key itself is never stored or emitted. The app binds its own key entity through composition (linkedEntity); there is no ALMADAR_API_KEY_ENTITY env.

```clojure
uses ApiKeyVerifier from "std/behaviors/std-api-key-verifier"
```

Entity: `ApiKeyRecord` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ApiKeyVerifier` | `VERIFY_KEY`, `KEY_PUMP`, `KEY_NEXT`, `SALT_UNUSABLE`, `KEY_ABSENT`, `KEY_FOUND` | `API_KEY_VERIFIED`, `API_KEY_REFUSED`, `KEY_NEXT`, `KEY_PUMP`, `SALT_UNUSABLE`, `KEY_FOUND`, `KEY_ABSENT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ApiKeyVerifier` | `maxQueue` | `number` | Queue bound |
| `ApiKeyVerifier` | `prefix` | `string` | Key prefix |
| `ApiKeyVerifier` | `salt` | `secret` | Hash salt |

### `std-api-keys`

mints an API key. MINT_KEY carries the key row's own fields as name/value pairs (owner, label, creator: whatever the keyEntity requires); the atom draws 32 bytes from the host CSPRNG, derives the plaintext as the prefix plus the sha256 hex of the draw (64 hex characters), hashes it with scrypt (N 16384, r 8, p 1, 32 bytes) over the salt exactly as @almadar/auth hashes a presented bearer, persists the row with id = that hash and lastFour set, and answers API_KEY_MINTED {plaintext, keyHash, lastFour} once: the plaintext is never stored. The salt is a secret knob: the kernel resolves its value inside hash/scrypt, so the program never holds it. A missing or malformed salt, a failed draw or a failed write answers API_KEY_FAILED with the cause. Verification stays in @almadar/auth (apiKeyVerifier), which accepts every key minted here.

```clojure
uses ApiKeys from "std/behaviors/std-api-keys"
```

Entity: `ApiKeyRecord` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ApiKeyMinter` | `MINT_KEY`, `SEED_DRAWN`, `SEED_FAILED`, `SALT_UNUSABLE`, `KEY_SAVED`, `KEY_NOT_SAVED` | `API_KEY_MINTED`, `API_KEY_FAILED`, `SEED_DRAWN`, `SEED_FAILED`, `SALT_UNUSABLE`, `KEY_SAVED`, `KEY_NOT_SAVED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ApiKeyMinter` | `keyEntity` | `entity` | Key entity |
| `ApiKeyMinter` | `prefix` | `string` | Key prefix |
| `ApiKeyMinter` | `salt` | `secret` | Hash salt |

### `std-audit-capture`

event-interceptor audit log / audit trail. Use when a user voices that a record's changes must be tracked, logged, or auditable (audit trail, track changes, change history, who edited what, mutation log, record changes, log every edit, edit history, modification log, who did what when, accountability log). Listens for the generic `EntityMutated` sentinel (rename via traitOverrides.events to the real mutation event, e.g. ContactSaved) and persists an AuditEntry row capturing actor, action, entity type/id, before/after snapshots, and timestamp. `captureEventTypes` filters on @payload.data.kind, or on the delivered event's own name when the payload carries no kind (empty = capture all). Every entry also records where the change came from — the delivering event, the behavior and module that emitted it, and the scheduled job when a tick caused it — with no change to the upstream emitter. Compose with `std-lifecycle` to apply retention. Composable via `extraTraits` to interpose audit logging behind any mutating trait.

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

turns a raw Authorization header (the exact-case Bearer prefix, as Rust) into a sealed Verified through the native jws/verify operator. BEARER_VERIFY { requestId?, authorization? }: no header answers BEARER_ANONYMOUS; a header that is not Bearer <three-segment token> refuses malformed. Keys are fetched from the jwksPath knob with one GET asked of a composed std-http-client trait (BV_GET out; its HTTP_REPLIED routes to JWKS_RAW and its HTTP_FAILED to JWKS_UNREACHABLE; the host, port and TLS name are that trait's knobs), as a JWK Set or as x509 certificates (each read through std-x509 and converted to a base64url JWK), kept until now plus the response max-age, and refetched on expiry or when the token kid is absent from the cache. jws/verify checks the signature (the kid picks the key), exp, nbf, iss, aud and sub against the issuer, audience and clockSkewSeconds knobs; a failure refuses with its kind (malformed, algorithm, key, signature, claim, expired, not-yet-valid, issuer, audience). The atom then applies the claim policy over Verified.claims (knobs requireAuthTime, allowedTenants): issued-in-future, auth-time, tenant. Success is BEARER_VERIFIED { requestId, verified } carrying the sealed Verified; the role is never read from a claim. A bearer starting with the keyPrefix knob goes only to std-api-key-verifier (VERIFY_KEY, answers API_KEY_VERIFIED/API_KEY_REFUSED, correlated by requestId) when ALMADAR_API_KEY_SALT is set (read at boot), else is refused keys-disabled; it never falls back to the JWT path, and a non-key bearer never reaches the key path. A verified key is BEARER_KEY_VERIFIED with the owner and the key claims (an API key makes no Verified). With FIREBASE_AUTH_EMULATOR_HOST set, an unsigned (alg none) token is verified by jws/verify against the emulatorIssuer and emulatorAudience knobs (the issuer and audience when empty) with allowUnsigned. Declare the JWKS host as a net grant on the program that composes the HTTP client.

```clojure
uses BearerVerify from "std/behaviors/std-bearer-verify"
```

Entity: `BearerCheck` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BearerVerifier` | `SETTINGS_READ`, `SETTINGS_CHECK`, `HELD_DRAIN`, `HELD_NEXT`, `BEARER_VERIFY`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `EMULATOR_READ`, `EMULATOR_UNREAD`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `API_KEY_VERIFIED`, `API_KEY_REFUSED`, `BEARER_PUMP`, `BEARER_NEXT`, `TOKEN_VERIFIED`, `JWKS_RAW`, `JWKS_REPLIED`, `JWKS_UNREACHABLE`, `X509_PARSED`, `X509_REFUSED`, `BEARER_CHECK` | `BEARER_VERIFIED`, `BEARER_KEY_VERIFIED`, `BEARER_ANONYMOUS`, `BEARER_REFUSED`, `BEARER_CHECK`, `TOKEN_VERIFIED`, `X509_PARSE`, `EMULATOR_READ`, `PROVIDER_READ`, `PROJECT_READ`, `OIDC_ISSUER_READ`, `OIDC_AUDIENCE_READ`, `ISSUER_UNREAD`, `EMULATOR_UNREAD`, `VERIFY_KEY`, `KEY_SALT_READ`, `KEY_SALT_UNREAD`, `BEARER_NEXT`, `SETTINGS_READ`, `SETTINGS_CHECK`, `HELD_DRAIN`, `HELD_NEXT`, `BEARER_VERIFY`, `BEARER_PUMP`, `BV_GET`, `JWKS_REPLIED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BearerVerifier` | `allowedTenants` | `[string]` | Allowed tenants |
| `BearerVerifier` | `audience` | `string` | Audience |
| `BearerVerifier` | `clockSkewSeconds` | `number` | Clock skew (s) |
| `BearerVerifier` | `emulatorAudience` | `string` | Emulator audience |
| `BearerVerifier` | `emulatorIssuer` | `string` | Emulator issuer |
| `BearerVerifier` | `epoch` | `instant` |  |
| `BearerVerifier` | `issuer` | `string` | Issuer |
| `BearerVerifier` | `issuerFromEnv` | `boolean` | Issuer from environment |
| `BearerVerifier` | `jwksPath` | `string` | JWKS path |
| `BearerVerifier` | `keyPrefix` | `string` | API key prefix |
| `BearerVerifier` | `keysFormat` | `string` | Key document format |
| `BearerVerifier` | `maxQueue` | `number` | Queue bound |
| `BearerVerifier` | `requireAuthTime` | `boolean` | Require auth_time |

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

GDPR Art. 17 right-to-be-forgotten queue. Tracks ErasureRequest rows through pending → grace → executed lifecycle with Cancel during grace. v1.0 ships the request lifecycle UI + knob set; auto-emit of ExecuteErasure after grace lands in v1.1 (loop-with-emit gap — docs/Almadar_Std_Factories.md). Target app/ atoms then own the actual delete or piiFields scrub via an ExecuteErasure listener.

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
| `ErasureWorkflow` | `ERASURE_REQUESTED`, `ErasureSaved`, `ErasureSaveFailed`, `ErasureLoaded`, `ErasureLoadFailed`, `OPEN`, `ExecScanLoaded`, `ExecScanFailed`, `ExecStepped`, `CLOSE`, `CANCEL_ERASURE`, `REFETCH_PAGE` | `CANCEL_ERASURE`, `CLOSE`, `ErasureLoaded`, `ErasureLoadFailed`, `ErasureSaved`, `ErasureSaveFailed`, `ExecuteErasure`, `ExecScanLoaded`, `ExecScanFailed`, `ExecStepped` |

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
| `CloseButton` | `leftIcon` | `icon` | Left Icon |
| `CloseButton` | `rightIcon` | `icon` | Right Icon |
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
| `ErasureWorkflow` | `tableLook` | `string` | Erasure queue table style |
| `ErasureWorkflow` | `targetEntity` | `string` | Target entity |
| `ErasureWorkflow` | `viewerRole` | `string` | Viewer's role |

### `std-dev-persona-picker`

the in-app way to sign in as a development persona. On start it asks std-dev-personas (composed here, rebound to the app's identity entity) for the personas and lists them by name as buttons; picking one asks for that persona's custom token and signs the session in with it through the server (TOKEN_SIGN_IN_REQUESTED { token } to the composed std-dev-personas, which runs jws/verify with allowUnsigned for the emulator issuer and then identity/sign-in), then shows who is signed in. When the personas are refused (the Auth emulator is not configured, so a deployment lists nobody), unreadable or none, it shows the empty state with the reason; a refused or failed sign-in shows its error with a retry. Every text is config. The picker's PersonaEvents instance of std-dev-personas is also the program's handler of the personas and persona-sign-in hooks, so a program mounts either this atom or std-identity's DevPersonas, never both. The sign-in token is the emulator's unsigned alg-none token, accepted by jws/verify only for the emulator issuer; this dev-only path is the one exception to tokens-never-in-payloads. The page is /dev/personas. An importing program restates the env, net and egress.

```clojure
uses DevPersonaPicker from "std/behaviors/std-dev-persona-picker"
```

Entity: `DevPersonaRow` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PersonaEvents` | `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_RESOLVED`, `AUTO_ROWS_FAILED`, `TOKEN_MINT`, `ANSWER_TOKEN_MINT`, `ANSWER_TOKEN_MINTED`, `TOKEN_MINTED`, `PERSONA_ACT_AS`, `TOKEN_SIGN_IN_REQUESTED`, `PERSONA_VERIFY`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `PERSONA_BOUND`, `PERSONA_UNBOUND`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `PERSONAS_REQUESTED`, `PERSONAS_CALLED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `PERSONA_SIGN_IN_REQUESTED`, `SIGN_IN_CALLED`, `SIGN_IN_HOST`, `SIGN_IN_ROW`, `PERSONA_REPLIED`, `SIGN_IN_CREATED`, `SIGN_IN_CLAIMS`, `SIGN_IN_UPDATED`, `SIGN_IN_ROW_MISSED`, `SIGN_IN_FAILED` | `PERSONAS_CALLED`, `SIGN_IN_CALLED`, `PERSONAS_ANSWERED`, `PERSONA_SIGN_IN_ANSWERED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `SIGN_IN_HOST`, `DP_POST`, `SIGN_IN_ROW`, `SIGN_IN_CLAIMS`, `SIGN_IN_CREATED`, `SIGN_IN_UPDATED`, `SIGN_IN_ROW_MISSED`, `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_ROWS_FAILED`, `AUTO_RESOLVED`, `TOKEN_MINT`, `ANSWER_TOKEN_MINT`, `ANSWER_TOKEN_MINTED`, `TOKEN_MINTED`, `PERSONA_BEARER`, `PERSONA_VERIFIED`, `PERSONA_REFUSED`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `SIGN_IN_FAILED` |
| `PersonaBinding` | `PERSONA_BEARER_PRESENT`, `BEARER_VERIFIED`, `ANONYMOUS_SEEN`, `REFUSED_SEEN`, `KEY_SEEN`, `SIGN_OUT_ASKED`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` | `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `BEARER_VERIFY`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `SIGN_OUT_ASKED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` |
| `PersonaHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PersonaPicker` | `LIST_ANSWERED`, `LIST_READ`, `LIST_REFUSED`, `PERSONA_PICKED`, `SIGN_IN_ANSWERED`, `SIGNED_IN`, `SIGN_IN_REFUSED`, `SWITCH_PERSONA`, `RETRY` | `PERSONAS_REQUESTED`, `PERSONA_SIGN_IN_REQUESTED`, `LIST_READ`, `TOKEN_SIGN_IN_REQUESTED`, `LIST_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `PersonaEvents` | `authEmulatorHost` | `string` | Auth emulator host |
| `PersonaEvents` | `autoSignIn` | `string` | Auto sign-in persona |
| `PersonaEvents` | `emulatorAudience` | `string` | Emulator audience |
| `PersonaEvents` | `emulatorIssuer` | `string` | Emulator issuer |
| `PersonaEvents` | `epoch` | `instant` | Epoch |
| `PersonaEvents` | `maxRows` | `number` | Personas listed |
| `PersonaEvents` | `projectId` | `string` | Project |
| `PersonaEvents` | `reservedClaims` | `[string]` | Reserved claims |
| `PersonaBinding` | `createIdentity` | `boolean` | Create the first identity row |
| `PersonaBinding` | `createRole` | `string` | Role of a first identity row |
| `PersonaBinding` | `createRoles` | `[std-identity-binding::CreateRoleRule]` | Roles of a first identity row by email domain |
| `PersonaBinding` | `identityEntity` | `entity` | Identity entity |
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
| `PersonaHttp` | `port` | `number` | Port |
| `PersonaHttp` | `recvBytes` | `number` | Read size |
| `PersonaHttp` | `serverName` | `string` | Server name |
| `PersonaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PersonaHttp` | `statusLinePattern` | `string` | Status line |
| `PersonaHttp` | `streams` | `[string]` | Streams |
| `PersonaHttp` | `targetPattern` | `string` | Target |
| `PersonaHttp` | `tls` | `boolean` | TLS |
| `PersonaHttp` | `tokenPattern` | `string` | Token |
| `PersonaHttp` | `valuePattern` | `string` | Header value |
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

sign in as a development persona against the local Firebase Auth emulator. Compose it with linkedEntity set to the app's identity entity: its rows are the personas. POST /api/hooks/personas answers 200 { success, personas, source } (every row with a non-empty id; source identity-entity, or none when there are no rows). POST /api/hooks/persona-sign-in with { id } makes that row an emulator user (uid = id, display name = name, every other non-null field but email a custom claim) and answers 200 { success, customToken, authEmulatorHost, projectId }, the token unsigned (alg none), which only the emulator accepts. A composed client may also ask by event (PERSONAS_REQUESTED, PERSONA_SIGN_IN_REQUESTED { id }) and read the same answers (PERSONAS_ANSWERED, PERSONA_SIGN_IN_ANSWERED); the sign-in token it carries is the emulator's unsigned alg-none token, accepted only by the local emulator, and this dev-only path is the one exception to tokens-never-in-payloads. Both answer 404 unless FIREBASE_AUTH_EMULATOR_HOST is 127.0.0.1:9099, so a deployment lists and signs in nobody; a body without an id is 400, an unknown id 404, a field named like a reserved token claim or an emulator refusal 500. The emulator calls go through the composed std-http-client trait PersonaHttp (127.0.0.1:9099 over plain TCP, net grant); its authorization header is the declared credential FIREBASE_AUTH_EMULATOR_OWNER (Bearer prefix), filled by the host at the send, so no token is written in the program. A persona sign-in (PERSONA_ACT_AS { persona, clientId? }, TOKEN_SIGN_IN_REQUESTED { token, clientId? }, autoSignIn) is one ask to the composed std-identity-binding trait PersonaBinding (docs/Almadar_Orbital_Core.md §11): the binder signs the clientId's session in, or with no clientId the session the step runs in; this atom only answers the binder's verify ask, reading FIREBASE_AUTH_EMULATOR_HOST before it accepts the unsigned token. The sign-in ask to PersonaBinding is its own keyed row (bind-<requestId>, std-identity-binding), routed by the listens of PersonaBinding with per.

```clojure
uses DevPersonas from "std/behaviors/std-dev-personas"
```

Entity: `DevPersona` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `PersonaHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `PersonaHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `PersonaBinding` | `PERSONA_BEARER_PRESENT`, `BEARER_VERIFIED`, `ANONYMOUS_SEEN`, `REFUSED_SEEN`, `KEY_SEEN`, `SIGN_OUT_ASKED`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` | `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `BEARER_VERIFY`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `SIGN_OUT_ASKED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` |
| `DevPersonas` | `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_RESOLVED`, `AUTO_ROWS_FAILED`, `TOKEN_MINT`, `ANSWER_TOKEN_MINT`, `ANSWER_TOKEN_MINTED`, `TOKEN_MINTED`, `PERSONA_ACT_AS`, `TOKEN_SIGN_IN_REQUESTED`, `PERSONA_VERIFY`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `PERSONA_BOUND`, `PERSONA_UNBOUND`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `PERSONAS_REQUESTED`, `PERSONAS_CALLED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `PERSONA_SIGN_IN_REQUESTED`, `SIGN_IN_CALLED`, `SIGN_IN_HOST`, `SIGN_IN_ROW`, `PERSONA_REPLIED`, `SIGN_IN_CREATED`, `SIGN_IN_CLAIMS`, `SIGN_IN_UPDATED`, `SIGN_IN_ROW_MISSED`, `SIGN_IN_FAILED` | `PERSONAS_CALLED`, `SIGN_IN_CALLED`, `PERSONAS_ANSWERED`, `PERSONA_SIGN_IN_ANSWERED`, `PERSONAS_HOST`, `PERSONAS_ROWS`, `PERSONAS_FAILED`, `SIGN_IN_HOST`, `DP_POST`, `SIGN_IN_ROW`, `SIGN_IN_CLAIMS`, `SIGN_IN_CREATED`, `SIGN_IN_UPDATED`, `SIGN_IN_ROW_MISSED`, `AUTO_HOST`, `AUTO_FAILED`, `AUTO_ROWS`, `AUTO_ROWS_FAILED`, `AUTO_RESOLVED`, `TOKEN_MINT`, `ANSWER_TOKEN_MINT`, `ANSWER_TOKEN_MINTED`, `TOKEN_MINTED`, `PERSONA_BEARER`, `PERSONA_VERIFIED`, `PERSONA_REFUSED`, `VERIFY_HOST`, `VERIFY_HOST_FAILED`, `PERSONA_SIGNED_IN`, `PERSONA_SIGN_IN_REFUSED`, `SIGN_IN_FAILED` |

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
| `PersonaHttp` | `port` | `number` | Port |
| `PersonaHttp` | `recvBytes` | `number` | Read size |
| `PersonaHttp` | `serverName` | `string` | Server name |
| `PersonaHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `PersonaHttp` | `statusLinePattern` | `string` | Status line |
| `PersonaHttp` | `streams` | `[string]` | Streams |
| `PersonaHttp` | `targetPattern` | `string` | Target |
| `PersonaHttp` | `tls` | `boolean` | TLS |
| `PersonaHttp` | `tokenPattern` | `string` | Token |
| `PersonaHttp` | `valuePattern` | `string` | Header value |
| `PersonaBinding` | `createIdentity` | `boolean` | Create the first identity row |
| `PersonaBinding` | `createRole` | `string` | Role of a first identity row |
| `PersonaBinding` | `createRoles` | `[std-identity-binding::CreateRoleRule]` | Roles of a first identity row by email domain |
| `PersonaBinding` | `identityEntity` | `entity` | Identity entity |
| `DevPersonas` | `authEmulatorHost` | `string` | Auth emulator host |
| `DevPersonas` | `autoSignIn` | `string` | Auto sign-in persona |
| `DevPersonas` | `emulatorAudience` | `string` | Emulator audience |
| `DevPersonas` | `emulatorIssuer` | `string` | Emulator issuer |
| `DevPersonas` | `epoch` | `instant` | Epoch |
| `DevPersonas` | `maxRows` | `number` | Personas listed |
| `DevPersonas` | `projectId` | `string` | Project |
| `DevPersonas` | `reservedClaims` | `[string]` | Reserved claims |

### `std-identity-binding`

the one owner of a sign-in (docs/Almadar_Orbital_Core.md §11). It runs in the program session only. BEARER_PRESENT { requestId, authorization, clientId, self? } is the ask every consumer makes (the dispatch route, the ticket mint, a guest session, a persona); it answers exactly one outcome per ask: IDENTITY_BOUND { requestId }, IDENTITY_ANONYMOUS { requestId } or IDENTITY_REFUSED { requestId, reason }. It asks its composed std-bearer-verify once (BEARER_VERIFY), in the program session, so one key cache serves the whole program; the verdict arrives as BEARER_VERIFIED { verified } or as ANONYMOUS_SEEN, REFUSED_SEEN or KEY_SEEN (an API key makes no Verified). A verified credential is bound to the named viewer's session with (identity/sign-in verified clientId) and every other verdict signs that session out with (identity/sign-out clientId), so the session the request runs in is signed in or out again on every request (a bearer header is stateless); with self true the ask binds the session the step runs in instead (no session named). Each ask is its own keyed row of IdentityAsk (key bind-<requestId>, EXEC-STEP-1a), so no step scans or rewrites a list of asks and a row returns to its defaults when its ask is answered (EXEC-STEP-1b): a consumer routes BEARER_PRESENT and a verdict (BEARER_VERIFIED, KEY_SEEN, ANONYMOUS_SEEN, REFUSED_SEEN) to the row with `per (str/concat "bind-" @payload.requestId)`; the outcome of the row's own identity/sign-in, identity/sign-out and first-row write completes on that row, whatever session it names. An ask naming no client session is anonymous when it carries no header and refused no-client-session when it does. A sign-in that answers no-identity with createIdentity on persists a row of identityEntity (id the subject, email and name from the claims, createRole when set) and verifies again once; a create that fails (a parallel ask of the same subject may have written the row) verifies its ask once more, and an ask that again finds no row is refused identity-no-identity, never creating twice; any other sign-in failure is refused identity-<kind>; an API key is refused api-key-identity. A session that has ended is bound like any other, so the mount that revives it runs as the credential its request carried (EXEC-IDENTITY-3). The role is only ever the identity row's.

```clojure
uses IdentityBinding from "std/behaviors/std-identity-binding"
```

Entity: `IdentityRow` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `IdentityBinder` | `BEARER_PRESENT`, `BEARER_VERIFIED`, `ANONYMOUS_SEEN`, `REFUSED_SEEN`, `KEY_SEEN`, `SIGN_OUT_ASKED`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` | `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `BEARER_VERIFY`, `IDENTITY_SIGNED_IN`, `IDENTITY_SIGN_IN_FAILED`, `IDENTITY_SIGNED_OUT`, `IDENTITY_SIGN_OUT_FAILED`, `SIGN_OUT_ASKED`, `CREATE_ROW`, `IDENTITY_CREATED`, `IDENTITY_CREATE_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `IdentityBinder` | `createIdentity` | `boolean` | Create the first identity row |
| `IdentityBinder` | `createRole` | `string` | Role of a first identity row |
| `IdentityBinder` | `createRoles` | `[CreateRoleRule]` | Roles of a first identity row by email domain |
| `IdentityBinder` | `identityEntity` | `entity` | Identity entity |

### `std-oauth`

OAuth 2 / OpenID Connect authorization-code flow with PKCE for Google, GitHub and Auth0. OAUTH_AUTHORIZE discovers the issuer (std-http-client), draws the state and PKCE verifier, builds the authorization URL in .lolo, keeps the pending grant in an owner-scoped OAuthGrant row and answers OAUTH_AUTHORIZED { authUrl, state, code }. OAUTH_CONNECT takes the grant once and asks the host credential store to exchange the callback code (credential-connect): the store holds the tokens for the signed-in viewer, so no token, verifier or vendor body ever reaches program state, an event or the journal; only the OAuthConnection row (account, avatar, scopes, connectedAt) is kept. OAUTH_REFRESH asks the store to refresh the held credential, OAUTH_USERINFO and OAUTH_REVOKE ride the viewer's held credential as a user-scoped secret segment, OAUTH_CONNECTION and OAUTH_DISCONNECT read and drop the connection. A host whose store cannot connect answers unavailable, which is OAUTH_CONNECT_ERROR with code NOT_CONFIGURED. Every failure answers the action's OAUTH_<ACTION>_ERROR ({code, message}); no token, verifier or vendor body reaches a failure.

```clojure
uses Oauth from "std/behaviors/std-oauth"
```

Entity: `OAuthFlow` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OAuthDiscoveryHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `OAuthDiscoveryHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `OAuthUserinfoHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `OAuthUserinfoHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `OAuthRevokeHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `OAuthRevokeHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `OAuthTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `OAuthClient` | `OAUTH_AUTHORIZE`, `OAUTH_HTTP_REPLIED`, `OAUTH_DRAWN`, `OAUTH_STORED`, `OAUTH_CONNECT`, `OAUTH_GRANT_ABSENT`, `OAUTH_GRANT_LOADED`, `OAUTH_GRANT_TAKEN`, `OAUTH_KNOWN`, `OAUTH_REFRESH`, `OAUTH_ROW_LOADED`, `OAUTH_USERINFO`, `OAUTH_REVOKE`, `OAUTH_CONNECTION`, `OAUTH_ROW_ABSENT`, `OAUTH_DISCONNECT`, `OAUTH_STEP_FAILED`, `OAUTH_HOST_FAILED`, `OAUTH_STORE_FAILED`, `OAUTH_GRANT_DROPPED` | `OAUTH_AUTHORIZED`, `OAUTH_REFRESHED`, `OAUTH_REVOKED`, `OAUTH_USERINFO_RESULT`, `OAUTH_CONNECTED`, `OAUTH_CONNECTION_RESULT`, `OAUTH_DISCONNECTED`, `OAUTH_AUTHORIZE_ERROR`, `OAUTH_CONNECT_ERROR`, `OAUTH_REFRESH_ERROR`, `OAUTH_REVOKE_ERROR`, `OAUTH_USERINFO_ERROR`, `OAUTH_CONNECTION_ERROR`, `OAUTH_DISCONNECT_ERROR`, `OAUTH_HTTP_SEND`, `OAUTH_STEP_FAILED`, `OAUTH_HOST_FAILED`, `OAUTH_STORE_FAILED`, `OAUTH_GRANT_DROPPED`, `OAUTH_DRAWN`, `OAUTH_STORED`, `OAUTH_GRANT_LOADED`, `OAUTH_GRANT_ABSENT`, `OAUTH_GRANT_TAKEN`, `OAUTH_ROW_LOADED`, `OAUTH_ROW_ABSENT`, `OAUTH_KNOWN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `OAuthDiscoveryHttp` | `alpn` | `[string]` | ALPN |
| `OAuthDiscoveryHttp` | `bodyMethods` | `[string]` | Body methods |
| `OAuthDiscoveryHttp` | `chunkSizePattern` | `string` | Chunk size |
| `OAuthDiscoveryHttp` | `credential` | `secret` | Credential |
| `OAuthDiscoveryHttp` | `credentialEncode` | `string` | Credential encode |
| `OAuthDiscoveryHttp` | `credentialHeader` | `string` | Credential header |
| `OAuthDiscoveryHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `OAuthDiscoveryHttp` | `credentialIn` | `string` | Credential placement |
| `OAuthDiscoveryHttp` | `credentialName` | `string` | Credential name |
| `OAuthDiscoveryHttp` | `credentialOptional` | `boolean` | Credential optional |
| `OAuthDiscoveryHttp` | `credentialPrefix` | `string` | Credential prefix |
| `OAuthDiscoveryHttp` | `credentialScope` | `string` | Credential scope |
| `OAuthDiscoveryHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `OAuthDiscoveryHttp` | `framingHeaders` | `[string]` | Framing headers |
| `OAuthDiscoveryHttp` | `hexDigits` | `string` | Hex digits |
| `OAuthDiscoveryHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `OAuthDiscoveryHttp` | `keepAlive` | `boolean` | Keep the connection |
| `OAuthDiscoveryHttp` | `lengthPattern` | `string` | Content length |
| `OAuthDiscoveryHttp` | `maxBody` | `number` | Largest body |
| `OAuthDiscoveryHttp` | `maxHead` | `number` | Largest head |
| `OAuthDiscoveryHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `OAuthDiscoveryHttp` | `pool` | `string` | Connection pool |
| `OAuthDiscoveryHttp` | `poolUses` | `number` | Calls per pooled socket |
| `OAuthDiscoveryHttp` | `port` | `number` | Port |
| `OAuthDiscoveryHttp` | `recvBytes` | `number` | Read size |
| `OAuthDiscoveryHttp` | `serverName` | `string` | Server name |
| `OAuthDiscoveryHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `OAuthDiscoveryHttp` | `statusLinePattern` | `string` | Status line |
| `OAuthDiscoveryHttp` | `streams` | `[string]` | Streams |
| `OAuthDiscoveryHttp` | `targetPattern` | `string` | Target |
| `OAuthDiscoveryHttp` | `tls` | `boolean` | TLS |
| `OAuthDiscoveryHttp` | `tokenPattern` | `string` | Token |
| `OAuthDiscoveryHttp` | `valuePattern` | `string` | Header value |
| `OAuthUserinfoHttp` | `alpn` | `[string]` | ALPN |
| `OAuthUserinfoHttp` | `bodyMethods` | `[string]` | Body methods |
| `OAuthUserinfoHttp` | `chunkSizePattern` | `string` | Chunk size |
| `OAuthUserinfoHttp` | `credential` | `secret` | Credential |
| `OAuthUserinfoHttp` | `credentialEncode` | `string` | Credential encode |
| `OAuthUserinfoHttp` | `credentialHeader` | `string` | Credential header |
| `OAuthUserinfoHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `OAuthUserinfoHttp` | `credentialIn` | `string` | Credential placement |
| `OAuthUserinfoHttp` | `credentialName` | `string` | Credential name |
| `OAuthUserinfoHttp` | `credentialOptional` | `boolean` | Credential optional |
| `OAuthUserinfoHttp` | `credentialPrefix` | `string` | Credential prefix |
| `OAuthUserinfoHttp` | `credentialScope` | `string` | Credential scope |
| `OAuthUserinfoHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `OAuthUserinfoHttp` | `framingHeaders` | `[string]` | Framing headers |
| `OAuthUserinfoHttp` | `hexDigits` | `string` | Hex digits |
| `OAuthUserinfoHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `OAuthUserinfoHttp` | `keepAlive` | `boolean` | Keep the connection |
| `OAuthUserinfoHttp` | `lengthPattern` | `string` | Content length |
| `OAuthUserinfoHttp` | `maxBody` | `number` | Largest body |
| `OAuthUserinfoHttp` | `maxHead` | `number` | Largest head |
| `OAuthUserinfoHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `OAuthUserinfoHttp` | `pool` | `string` | Connection pool |
| `OAuthUserinfoHttp` | `poolUses` | `number` | Calls per pooled socket |
| `OAuthUserinfoHttp` | `port` | `number` | Port |
| `OAuthUserinfoHttp` | `recvBytes` | `number` | Read size |
| `OAuthUserinfoHttp` | `serverName` | `string` | Server name |
| `OAuthUserinfoHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `OAuthUserinfoHttp` | `statusLinePattern` | `string` | Status line |
| `OAuthUserinfoHttp` | `streams` | `[string]` | Streams |
| `OAuthUserinfoHttp` | `targetPattern` | `string` | Target |
| `OAuthUserinfoHttp` | `tls` | `boolean` | TLS |
| `OAuthUserinfoHttp` | `tokenPattern` | `string` | Token |
| `OAuthUserinfoHttp` | `valuePattern` | `string` | Header value |
| `OAuthRevokeHttp` | `alpn` | `[string]` | ALPN |
| `OAuthRevokeHttp` | `bodyMethods` | `[string]` | Body methods |
| `OAuthRevokeHttp` | `chunkSizePattern` | `string` | Chunk size |
| `OAuthRevokeHttp` | `credential` | `secret` | Credential |
| `OAuthRevokeHttp` | `credentialEncode` | `string` | Credential encode |
| `OAuthRevokeHttp` | `credentialHeader` | `string` | Credential header |
| `OAuthRevokeHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `OAuthRevokeHttp` | `credentialIn` | `string` | Credential placement |
| `OAuthRevokeHttp` | `credentialName` | `string` | Credential name |
| `OAuthRevokeHttp` | `credentialOptional` | `boolean` | Credential optional |
| `OAuthRevokeHttp` | `credentialPrefix` | `string` | Credential prefix |
| `OAuthRevokeHttp` | `credentialScope` | `string` | Credential scope |
| `OAuthRevokeHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `OAuthRevokeHttp` | `framingHeaders` | `[string]` | Framing headers |
| `OAuthRevokeHttp` | `hexDigits` | `string` | Hex digits |
| `OAuthRevokeHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `OAuthRevokeHttp` | `keepAlive` | `boolean` | Keep the connection |
| `OAuthRevokeHttp` | `lengthPattern` | `string` | Content length |
| `OAuthRevokeHttp` | `maxBody` | `number` | Largest body |
| `OAuthRevokeHttp` | `maxHead` | `number` | Largest head |
| `OAuthRevokeHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `OAuthRevokeHttp` | `pool` | `string` | Connection pool |
| `OAuthRevokeHttp` | `poolUses` | `number` | Calls per pooled socket |
| `OAuthRevokeHttp` | `port` | `number` | Port |
| `OAuthRevokeHttp` | `recvBytes` | `number` | Read size |
| `OAuthRevokeHttp` | `serverName` | `string` | Server name |
| `OAuthRevokeHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `OAuthRevokeHttp` | `statusLinePattern` | `string` | Status line |
| `OAuthRevokeHttp` | `streams` | `[string]` | Streams |
| `OAuthRevokeHttp` | `targetPattern` | `string` | Target |
| `OAuthRevokeHttp` | `tls` | `boolean` | TLS |
| `OAuthRevokeHttp` | `tokenPattern` | `string` | Token |
| `OAuthRevokeHttp` | `valuePattern` | `string` | Header value |
| `OAuthTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `OAuthTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `OAuthClient` | `authClientId` | `string` | OAuth client id |
| `OAuthClient` | `clientAuth` | `string` | Client authentication |
| `OAuthClient` | `clientId` | `secret` | OAuth client id credential |
| `OAuthClient` | `clientSecret` | `secret` | OAuth client secret credential |
| `OAuthClient` | `credential` | `secret` | Connection credential |
| `OAuthClient` | `grantTtlMs` | `number` | Authorization lifetime |
| `OAuthClient` | `issuerUrl` | `string` | OIDC issuer |
| `OAuthClient` | `provider` | `string` | OAuth provider |
| `OAuthClient` | `redirectUri` | `string` | Default redirect URI |
| `OAuthClient` | `revocationOrigin` | `string` | Revocation origin |
| `OAuthClient` | `userinfoOrigin` | `string` | Userinfo origin |

### `std-opaque-token`

unguessable opaque tokens kept as rows of the caller's entity, for a holder with no account (a stream ticket, a share link, an invite). MINT_TOKEN { key, fields, ttlMs } draws 32 bytes from the host CSPRNG and keeps the base64url draw as the token; it stores only the token's SHA-256 (hex) as the row's id, with the caller's own fields (name/value pairs, as text) and, when ttlMs is above 0, the expiry field set ttlMs from now, then answers TOKEN_MINTED { key, token, id, expiresAt } once: the token is never stored. RESOLVE_TOKEN { key, token } reads exactly the row the token hashes to and answers TOKEN_RESOLVED { key, id, row }; with singleUse on, the row is first claimed (its expiry set to now), then answered and deleted, so it works once. A token that hashes to no row answers TOKEN_REFUSED unknown, one past its expiry expired (an expired single-use row is still deleted), one already spent used; a failed draw answers seed, a failed write or read store. Minting (OpaqueTokenMint) and resolving (OpaqueTokenResolve) are two traits, so a caller composes only what it does; each answers TOKEN_REFUSED busy to a request while one of its own is in flight, and a caller that needs a queue keeps its own. The row entity should declare `@read server` so no visitor lists tokens.

```clojure
uses OpaqueToken from "std/behaviors/std-opaque-token"
```

Entity: `OpaqueTokenRecord` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `OpaqueTokenMint` | `MINT_TOKEN`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` | `TOKEN_MINTED`, `TOKEN_REFUSED`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` |
| `OpaqueTokenResolve` | `RESOLVE_TOKEN`, `TOKEN_WRITE_FAILED`, `TOKEN_ROW_ABSENT`, `TOKEN_ROW_FOUND`, `TOKEN_SPENT`, `TOKEN_NOT_SPENT`, `TOKEN_ROW_CLAIMED` | `TOKEN_RESOLVED`, `TOKEN_REFUSED`, `TOKEN_REVOKE_FAILED`, `TOKEN_WRITE_FAILED`, `TOKEN_ROW_FOUND`, `TOKEN_ROW_ABSENT`, `TOKEN_SPENT`, `TOKEN_ROW_CLAIMED`, `TOKEN_NOT_SPENT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `OpaqueTokenMint` | `expiresAtField` | `string` | Expiry field |
| `OpaqueTokenMint` | `tokenEntity` | `entity` | Token rows |
| `OpaqueTokenResolve` | `expiresAtField` | `string` | Expiry field |
| `OpaqueTokenResolve` | `singleUse` | `boolean` | Single use |
| `OpaqueTokenResolve` | `tokenEntity` | `entity` | Token rows |

### `std-permission-matrix`

role × module permission grant table / capability matrix admin surface. Use when a user voices that permissions must be managed per role and module (permission matrix, role permissions, capability matrix, permission grants, access matrix, who can see finance, hide margins, module-level permissions, admin permission screen, grant management, finance visibility by role, restrict modules by role). Persists PermissionGrant rows (workspaceId + role + module + capability flags canReadFinance / canSeeOthersHours / canSeeMargins) with full CRUD on an admin page mounted at /admin/permissions — create/edit forms are the std-modal ModalRecordModal substrate (the corpus's two-trait CRUD shape, mirroring std-list), persists live in a sibling coordinator trait, and adminRoles is ENFORCED at the persist boundary (a viewer whose role is not listed cannot fire a write, from the button or from the bus). Ships a query trait other traits consult event-wise: CHECK_GRANT { role, module } fetches the matching grant(s) and re-emits GRANT_RESOLVED { role, module, canReadFinance, canSeeOthersHours, canSeeMargins, found }. Grant SURFACE only — entity-layer @read/@update gate integration is a recorded core gap (gates are pure @entity/@user S-expressions and cannot consult another entity's rows), so enforcement stays with the consumer until that core lands.

```clojure
uses PermissionMatrix from "std/behaviors/std-permission-matrix"
```

Entity: `PermissionGrant` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoadingSpinner` | none | none |
| `ErrorSpinner` | none | none |
| `LoadingText` | none | none |
| `ShieldCheckIcon` | none | none |
| `PermissionMatrixTitle` | none | none |
| `GrantDivider` | none | none |
| `ErrorAlert` | none | none |
| `PermissionMatrixAdmin` | `PermissionGrantLoaded`, `PermissionGrantLoadFailed`, `REFETCH_PAGE` | `NEW`, `EDIT`, `DELETE`, `PermissionGrantLoaded`, `PermissionGrantLoadFailed` |
| `PermissionGrantCreate` | `ModalRecordLoadFailed`, `SEED`, `NEW`, `CLOSE`, `GRANT_CREATED`, `SAVED`, `SAVE_REJECTED` | `GRANT_CREATED`, `CLOSE`, `ModalRecordLoadFailed`, `ModalRecordLoaded` |
| `PermissionGrantEdit` | `ModalRecordLoadFailed`, `SEED`, `EDIT`, `CLOSE`, `GRANT_UPDATED`, `SAVED`, `SAVE_REJECTED` | `GRANT_UPDATED`, `CLOSE`, `ModalRecordLoadFailed`, `ModalRecordLoaded` |
| `PermissionGrantPersistor` | `DO_CREATE`, `DO_UPDATE`, `DO_DELETE`, `PermissionGrantSaveFailed`, `PermissionGrantDeleteFailed` | `PermissionGrantSaved`, `PermissionGrantSaveFailed`, `PermissionGrantDeleted`, `PermissionGrantDeleteFailed` |
| `PermissionGrantQuery` | `CHECK_GRANT`, `GrantCheckLoaded`, `GrantCheckFailed` | `GRANT_RESOLVED`, `GrantCheckLoaded`, `GrantCheckFailed` |
| `PermissionHolderSync` | `SYNC_PERMISSIONS`, `SyncGrantsLoaded`, `SyncHoldersLoaded`, `PermissionsWritten`, `PermissionSyncFailed` | `PERMISSIONS_SYNCED`, `PermissionSyncFailed`, `SyncGrantsLoaded`, `SyncHoldersLoaded`, `PermissionsWritten` |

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
| `ShieldCheckIcon` | `animation` | `string` | Animation |
| `ShieldCheckIcon` | `ariaBusy` | `boolean` | Aria-busy |
| `ShieldCheckIcon` | `ariaCurrent` | `string` | Aria-current |
| `ShieldCheckIcon` | `ariaDescribedby` | `string` | Aria-describedby |
| `ShieldCheckIcon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ShieldCheckIcon` | `ariaHidden` | `boolean` | Aria-hidden |
| `ShieldCheckIcon` | `ariaLabel` | `string` | Aria-label |
| `ShieldCheckIcon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ShieldCheckIcon` | `ariaLive` | `string` | Aria-live |
| `ShieldCheckIcon` | `ariaPressed` | `string` | Aria-pressed |
| `ShieldCheckIcon` | `ariaSelected` | `boolean` | Aria-selected |
| `ShieldCheckIcon` | `className` | `string` | Class Name |
| `ShieldCheckIcon` | `color` | `string` | Color |
| `ShieldCheckIcon` | `dir` | `string` | Dir |
| `ShieldCheckIcon` | `enter` | `string` | Enter |
| `ShieldCheckIcon` | `enterDelay` | `number` | Enter Delay |
| `ShieldCheckIcon` | `icon` | `icon` | Icon |
| `ShieldCheckIcon` | `lang` | `string` | Lang |
| `ShieldCheckIcon` | `name` | `string` | Name |
| `ShieldCheckIcon` | `role` | `string` | Role |
| `ShieldCheckIcon` | `size` | `string` | Size |
| `ShieldCheckIcon` | `skeleton` | `string` | Skeleton |
| `ShieldCheckIcon` | `strokeWidth` | `number` | Stroke Width |
| `ShieldCheckIcon` | `style` | `Map<string,string>` | Style |
| `ShieldCheckIcon` | `tabIndex` | `number` | Tab Index |
| `PermissionMatrixTitle` | `align` | `string` | Align |
| `PermissionMatrixTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `PermissionMatrixTitle` | `ariaCurrent` | `string` | Aria-current |
| `PermissionMatrixTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `PermissionMatrixTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `PermissionMatrixTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `PermissionMatrixTitle` | `ariaLabel` | `string` | Aria-label |
| `PermissionMatrixTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `PermissionMatrixTitle` | `ariaLive` | `string` | Aria-live |
| `PermissionMatrixTitle` | `ariaPressed` | `string` | Aria-pressed |
| `PermissionMatrixTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `PermissionMatrixTitle` | `asProp` | `string` | As |
| `PermissionMatrixTitle` | `children` | `node` | Children |
| `PermissionMatrixTitle` | `className` | `string` | Class Name |
| `PermissionMatrixTitle` | `color` | `string` | Color |
| `PermissionMatrixTitle` | `content` | `node` | Content |
| `PermissionMatrixTitle` | `dir` | `string` | Dir |
| `PermissionMatrixTitle` | `enter` | `string` | Enter |
| `PermissionMatrixTitle` | `enterDelay` | `number` | Enter Delay |
| `PermissionMatrixTitle` | `format` | `string` | Format |
| `PermissionMatrixTitle` | `lang` | `string` | Lang |
| `PermissionMatrixTitle` | `level` | `number` | Level |
| `PermissionMatrixTitle` | `overflow` | `string` | Overflow |
| `PermissionMatrixTitle` | `role` | `string` | Role |
| `PermissionMatrixTitle` | `size` | `string` | Size |
| `PermissionMatrixTitle` | `skeleton` | `string` | Skeleton |
| `PermissionMatrixTitle` | `style` | `Map<string,string>` | Style |
| `PermissionMatrixTitle` | `tabIndex` | `number` | Tab Index |
| `PermissionMatrixTitle` | `truncate` | `boolean` | Truncate |
| `PermissionMatrixTitle` | `variant` | `string` | Variant |
| `PermissionMatrixTitle` | `weight` | `string` | Weight |
| `GrantDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `GrantDivider` | `ariaCurrent` | `string` | Aria-current |
| `GrantDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `GrantDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `GrantDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `GrantDivider` | `ariaLabel` | `string` | Aria-label |
| `GrantDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `GrantDivider` | `ariaLive` | `string` | Aria-live |
| `GrantDivider` | `ariaPressed` | `string` | Aria-pressed |
| `GrantDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `GrantDivider` | `className` | `string` | Class Name |
| `GrantDivider` | `dir` | `string` | Dir |
| `GrantDivider` | `enter` | `string` | Enter |
| `GrantDivider` | `enterDelay` | `number` | Enter Delay |
| `GrantDivider` | `label` | `string` | Label |
| `GrantDivider` | `lang` | `string` | Lang |
| `GrantDivider` | `orientation` | `string` | Orientation |
| `GrantDivider` | `role` | `string` | Role |
| `GrantDivider` | `skeleton` | `string` | Skeleton |
| `GrantDivider` | `tabIndex` | `number` | Tab Index |
| `GrantDivider` | `variant` | `string` | Variant |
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
| `PermissionMatrixAdmin` | `itemActions` | `[ItemAction]` | Row actions |
| `PermissionMatrixAdmin` | `itemClickEvent` | `event` | Row click |
| `PermissionMatrixAdmin` | `moduleLabels` | `Map<string,string>` | Module names |
| `PermissionMatrixAdmin` | `newLabel` | `string` | Create button label |
| `PermissionMatrixAdmin` | `pageSize` | `number` | How many grants to fetch per page? |
| `PermissionMatrixAdmin` | `roleLabels` | `Map<string,string>` | Role names |
| `PermissionMatrixAdmin` | `viewerRole` | `string` | Viewer's role |
| `PermissionGrantCreate` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `PermissionGrantCreate` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `PermissionGrantCreate` | `detailPattern` | `pattern` | Layout pattern |
| `PermissionGrantCreate` | `detailSlot` | `slot` | Render slot |
| `PermissionGrantCreate` | `fieldOverrides` | `[std-modal::ModalFieldOverride]` | Any per-field display copy overrides? |
| `PermissionGrantCreate` | `fields` | `[string]` | Which fields appear in the form? |
| `PermissionGrantCreate` | `icon` | `string` | Which icon appears in the modal header? |
| `PermissionGrantCreate` | `maxRows` | `number` | Most rows per load |
| `PermissionGrantCreate` | `mode` | `string` | Is this for creating or editing? |
| `PermissionGrantCreate` | `savedMessage` | `string` | What should the confirmation say? |
| `PermissionGrantCreate` | `title` | `string` | What should the modal heading say? |
| `PermissionGrantEdit` | `awaitSave` | `boolean` | Keep the form open until the save is confirmed? |
| `PermissionGrantEdit` | `conditionalFields` | `Map<string,SExpr>` | Which fields show only under a condition? |
| `PermissionGrantEdit` | `detailPattern` | `pattern` | Layout pattern |
| `PermissionGrantEdit` | `detailSlot` | `slot` | Render slot |
| `PermissionGrantEdit` | `fieldOverrides` | `[std-modal::ModalFieldOverride]` | Any per-field display copy overrides? |
| `PermissionGrantEdit` | `fields` | `[string]` | Which fields appear in the form? |
| `PermissionGrantEdit` | `icon` | `string` | Which icon appears in the modal header? |
| `PermissionGrantEdit` | `maxRows` | `number` | Most rows per load |
| `PermissionGrantEdit` | `mode` | `string` | Is this for creating or editing? |
| `PermissionGrantEdit` | `savedMessage` | `string` | What should the confirmation say? |
| `PermissionGrantEdit` | `title` | `string` | What should the modal heading say? |
| `PermissionGrantPersistor` | `adminRoles` | `[string]` | Who can manage grants? |
| `PermissionGrantQuery` | `enabled` | `boolean` | Answer permission lookups |
| `PermissionGrantQuery` | `maxRows` | `number` | Grant rows per lookup |
| `PermissionHolderSync` | `maxGrants` | `number` | Grant rows per sync |
| `PermissionHolderSync` | `maxHolders` | `number` | Holders per sync |
| `PermissionHolderSync` | `modules` | `[string]` | Modules |

### `std-row-access-control`

row-level access control gate / ownership filter / role-based row visibility. Use when a user voices that only certain users should see or edit certain records (only the owner can edit, private to owner, owner-only visibility, only see your own records, role-based visibility, admin-only access, visible to admins only, restricted to role, permission gate, ownership scoping, hide from other users, only show mine). Listens for `RowsLoaded` (rename via traitOverrides.events to the consumer's load event), filters `@payload.data` by `@user.id` (when `ownerField` is set) and/or `@user.role` (when `visibleRoles` is non-empty), re-emits `RowsFiltered` for downstream consumers (rename to wire into the UI atom's listen). Composable via `extraTraits` to interpose between a data fetch and a list/grid UI.

```clojure
uses RowAccessControl from "std/behaviors/std-row-access-control"
```

Entity: `RowAccessRow` (runtime)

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
