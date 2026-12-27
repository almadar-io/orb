<!-- Generated from the Orb site docs (/docs/reference/behaviors/flow) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Flow

26 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-anim-tick`

sprite animation clock atom. Owns a global animation counter and exposes the current frame NAME (@entity.frameName = frames[counter % len]) every 100ms tick. Boards compose it via `uses` + a trait-ref rebound (linkedEntity) to the board entity; render-ui merges @entity.frameName onto the animated sprite's asset, replacing the inlined animTick frame counters that were duplicated across game boards. 1.1.0 redesign: the 1.0.0 units-frame-advance / effects-aging sets were removed — numeric unit frames served the pre-animation-contract regime (draw-sprite paints atlas sub-texture NAMES, which is exactly what frameName now exposes; zero consumers existed), effects aging is owned by std-fx-particles, and the shared-entity one-writer rule (ORB_SHARED_ENTITY_FIELD_CONFLICT) forbids a shared atom co-writing fields a board's own ticks also write. Tick interval is a language-level literal (100ms); the config surface is `frames`.

```clojure
uses AnimTick from "std/behaviors/std-anim-tick"
```

Entity: `AnimTickItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AnimTick` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AnimTick` | `frames` | `[string]` | Frame names |

### `std-approval-gate`

generic approval gate / approver workflow, split into a model, a web view and a Rasm view. Use when a user voices that an action must be reviewed, approved, signed off, or authorized by a privileged role before it proceeds (admin approval, supervisor sign-off, manager approval, gatekeeper review, editor approval, senior editor approval, reviewer approval, publishing approval, draft approval, content review, submit drafts then editors review and approve or reject, needs approval before going live, requires sign-off before publish). ApprovalGateModel persists ApprovalRequest rows, reads the PENDING ones and announces every change as APPROVAL_SCENE { scene }; ApprovalGateReview draws the scene as the web review queue (what is being approved and who asked, with Approve / Deny actions, Deny capturing a written reason); ApprovalGateRasm paints it on the Rasm canvas through the Rasm kit's data events (an overlay holding a state block, a selectable row list, Approve / Deny / View buttons, a pager and the deny form). approverRoles is ENFORCED by the model's review transitions themselves: an APPROVE/DENY from a viewer whose role is not listed does not fire, whichever view sent it. blockSelfApproval additionally stops a reviewer approving their own request (four-eyes) — DENY stays allowed as self-withdrawal. On approval emits ApprovalGranted; on denial emits ApprovalDenied (with the reason). Hosts that replay the gated action MUST route a failed replay back via APPROVAL_REPLAY_FAILED so the request reopens instead of being silently consumed. Compose onto any orbital whose action you want to gate: the target orbital emits an external event, an ApprovalRequest row is created (stamp subjectLabel/subjectId/requestedBy so reviewers see what they are judging), and downstream effects wait on ApprovalGranted. Differs from std-mod-queue, which is content-moderation-specific.

```clojure
uses ApprovalGate from "std/behaviors/std-approval-gate"
```

Entity: `ApprovalRequest` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoadingSpinner` | none | none |
| `ErrorSpinner` | none | none |
| `LoadingText` | none | none |
| `ShieldCheckIcon` | none | none |
| `ApprovalQueueTitle` | none | none |
| `DenyReasonTitle` | none | none |
| `DenyReasonHint` | none | none |
| `CloseButton` | none | `CLOSE` |
| `ApprovalDivider` | none | none |
| `ErrorAlert` | none | none |
| `ApprovalGateModel` | `ApprovalRequestLoaded`, `ApprovalRequestLoadFailed`, `APPROVAL_REPLAY_FAILED`, `ApprovalRequestReviewFailed`, `OPEN`, `CLOSE`, `REFETCH_PAGE`, `OPEN_SUBJECT_PRESSED`, `APPROVE`, `DENY`, `ApprovalRequestReviewed`, `CONFIRM_DENY`, `CANCEL_DENY` | `OPEN_SUBJECT`, `ApprovalGranted`, `ApprovalDenied`, `ApprovalRequestLoaded`, `ApprovalRequestLoadFailed`, `ApprovalRequestReviewed`, `ApprovalRequestReviewFailed`, `APPROVAL_SCENE` |
| `ApprovalGateReview` | `APPROVAL_SCENE`, `REFETCH_PAGE`, `APPROVE`, `DENY`, `OPEN_SUBJECT_CLICK`, `CONFIRM_DENY`, `CANCEL_DENY`, `CLOSE` | `APPROVE`, `DENY`, `CONFIRM_DENY`, `CANCEL_DENY`, `CLOSE`, `REFETCH_PAGE_PRESSED`, `APPROVE_PRESSED`, `DENY_PRESSED`, `OPEN_SUBJECT_PRESSED`, `CONFIRM_DENY_PRESSED`, `CANCEL_DENY_PRESSED`, `CLOSE_PRESSED` |
| `ApprovalGateRasm` | `APPROVAL_SCENE`, `APPROVAL_ROW_TAPPED`, `APPROVE_TAPPED`, `DENY_TAPPED`, `VIEW_TAPPED`, `APPROVAL_PAGE_TAPPED`, `APPROVAL_NOTES_CHANGED`, `CONFIRM_DENY_TAPPED`, `CANCEL_DENY_TAPPED`, `RASM_OVERLAY_DISMISSED` | `RASM_OVERLAY_OPEN`, `RASM_OVERLAY_CLOSE`, `RASM_STATE_SET`, `RASM_LIST_ROWS`, `RASM_PRESS_SET`, `RASM_PAGER_SET`, `RASM_TEXT_SET`, `RASM_TEXTFIELD_SET`, `REFETCH_PAGE_PRESSED`, `APPROVE_PRESSED`, `DENY_PRESSED`, `OPEN_SUBJECT_PRESSED`, `CONFIRM_DENY_PRESSED`, `CANCEL_DENY_PRESSED`, `CLOSE_PRESSED` |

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
| `ApprovalQueueTitle` | `align` | `string` | Align |
| `ApprovalQueueTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `ApprovalQueueTitle` | `ariaCurrent` | `string` | Aria-current |
| `ApprovalQueueTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `ApprovalQueueTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ApprovalQueueTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `ApprovalQueueTitle` | `ariaLabel` | `string` | Aria-label |
| `ApprovalQueueTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ApprovalQueueTitle` | `ariaLive` | `string` | Aria-live |
| `ApprovalQueueTitle` | `ariaPressed` | `string` | Aria-pressed |
| `ApprovalQueueTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `ApprovalQueueTitle` | `asProp` | `string` | As |
| `ApprovalQueueTitle` | `children` | `node` | Children |
| `ApprovalQueueTitle` | `className` | `string` | Class Name |
| `ApprovalQueueTitle` | `color` | `string` | Color |
| `ApprovalQueueTitle` | `content` | `node` | Content |
| `ApprovalQueueTitle` | `dir` | `string` | Dir |
| `ApprovalQueueTitle` | `enter` | `string` | Enter |
| `ApprovalQueueTitle` | `enterDelay` | `number` | Enter Delay |
| `ApprovalQueueTitle` | `format` | `string` | Format |
| `ApprovalQueueTitle` | `lang` | `string` | Lang |
| `ApprovalQueueTitle` | `level` | `number` | Level |
| `ApprovalQueueTitle` | `overflow` | `string` | Overflow |
| `ApprovalQueueTitle` | `role` | `string` | Role |
| `ApprovalQueueTitle` | `size` | `string` | Size |
| `ApprovalQueueTitle` | `skeleton` | `string` | Skeleton |
| `ApprovalQueueTitle` | `style` | `Map<string,string>` | Style |
| `ApprovalQueueTitle` | `tabIndex` | `number` | Tab Index |
| `ApprovalQueueTitle` | `truncate` | `boolean` | Truncate |
| `ApprovalQueueTitle` | `variant` | `string` | Variant |
| `ApprovalQueueTitle` | `weight` | `string` | Weight |
| `DenyReasonTitle` | `align` | `string` | Align |
| `DenyReasonTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `DenyReasonTitle` | `ariaCurrent` | `string` | Aria-current |
| `DenyReasonTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `DenyReasonTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `DenyReasonTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `DenyReasonTitle` | `ariaLabel` | `string` | Aria-label |
| `DenyReasonTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `DenyReasonTitle` | `ariaLive` | `string` | Aria-live |
| `DenyReasonTitle` | `ariaPressed` | `string` | Aria-pressed |
| `DenyReasonTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `DenyReasonTitle` | `asProp` | `string` | As |
| `DenyReasonTitle` | `children` | `node` | Children |
| `DenyReasonTitle` | `className` | `string` | Class Name |
| `DenyReasonTitle` | `color` | `string` | Color |
| `DenyReasonTitle` | `content` | `node` | Content |
| `DenyReasonTitle` | `dir` | `string` | Dir |
| `DenyReasonTitle` | `enter` | `string` | Enter |
| `DenyReasonTitle` | `enterDelay` | `number` | Enter Delay |
| `DenyReasonTitle` | `format` | `string` | Format |
| `DenyReasonTitle` | `lang` | `string` | Lang |
| `DenyReasonTitle` | `level` | `number` | Level |
| `DenyReasonTitle` | `overflow` | `string` | Overflow |
| `DenyReasonTitle` | `role` | `string` | Role |
| `DenyReasonTitle` | `size` | `string` | Size |
| `DenyReasonTitle` | `skeleton` | `string` | Skeleton |
| `DenyReasonTitle` | `style` | `Map<string,string>` | Style |
| `DenyReasonTitle` | `tabIndex` | `number` | Tab Index |
| `DenyReasonTitle` | `truncate` | `boolean` | Truncate |
| `DenyReasonTitle` | `variant` | `string` | Variant |
| `DenyReasonTitle` | `weight` | `string` | Weight |
| `DenyReasonHint` | `align` | `string` | Align |
| `DenyReasonHint` | `ariaBusy` | `boolean` | Aria-busy |
| `DenyReasonHint` | `ariaCurrent` | `string` | Aria-current |
| `DenyReasonHint` | `ariaDescribedby` | `string` | Aria-describedby |
| `DenyReasonHint` | `ariaExpanded` | `boolean` | Aria-expanded |
| `DenyReasonHint` | `ariaHidden` | `boolean` | Aria-hidden |
| `DenyReasonHint` | `ariaLabel` | `string` | Aria-label |
| `DenyReasonHint` | `ariaLabelledby` | `string` | Aria-labelledby |
| `DenyReasonHint` | `ariaLive` | `string` | Aria-live |
| `DenyReasonHint` | `ariaPressed` | `string` | Aria-pressed |
| `DenyReasonHint` | `ariaSelected` | `boolean` | Aria-selected |
| `DenyReasonHint` | `asProp` | `string` | As |
| `DenyReasonHint` | `children` | `node` | Children |
| `DenyReasonHint` | `className` | `string` | Class Name |
| `DenyReasonHint` | `color` | `string` | Color |
| `DenyReasonHint` | `content` | `node` | Content |
| `DenyReasonHint` | `dir` | `string` | Dir |
| `DenyReasonHint` | `enter` | `string` | Enter |
| `DenyReasonHint` | `enterDelay` | `number` | Enter Delay |
| `DenyReasonHint` | `format` | `string` | Format |
| `DenyReasonHint` | `lang` | `string` | Lang |
| `DenyReasonHint` | `level` | `number` | Level |
| `DenyReasonHint` | `overflow` | `string` | Overflow |
| `DenyReasonHint` | `role` | `string` | Role |
| `DenyReasonHint` | `size` | `string` | Size |
| `DenyReasonHint` | `skeleton` | `string` | Skeleton |
| `DenyReasonHint` | `style` | `Map<string,string>` | Style |
| `DenyReasonHint` | `tabIndex` | `number` | Tab Index |
| `DenyReasonHint` | `truncate` | `boolean` | Truncate |
| `DenyReasonHint` | `variant` | `string` | Variant |
| `DenyReasonHint` | `weight` | `string` | Weight |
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
| `ApprovalDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `ApprovalDivider` | `ariaCurrent` | `string` | Aria-current |
| `ApprovalDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `ApprovalDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ApprovalDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `ApprovalDivider` | `ariaLabel` | `string` | Aria-label |
| `ApprovalDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ApprovalDivider` | `ariaLive` | `string` | Aria-live |
| `ApprovalDivider` | `ariaPressed` | `string` | Aria-pressed |
| `ApprovalDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `ApprovalDivider` | `className` | `string` | Class Name |
| `ApprovalDivider` | `dir` | `string` | Dir |
| `ApprovalDivider` | `enter` | `string` | Enter |
| `ApprovalDivider` | `enterDelay` | `number` | Enter Delay |
| `ApprovalDivider` | `label` | `string` | Label |
| `ApprovalDivider` | `lang` | `string` | Lang |
| `ApprovalDivider` | `orientation` | `string` | Orientation |
| `ApprovalDivider` | `role` | `string` | Role |
| `ApprovalDivider` | `skeleton` | `string` | Skeleton |
| `ApprovalDivider` | `tabIndex` | `number` | Tab Index |
| `ApprovalDivider` | `variant` | `string` | Variant |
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
| `ApprovalGateModel` | `approverRoles` | `[string]` | Who can approve requests? |
| `ApprovalGateModel` | `blockSelfApproval` | `boolean` | Block approving your own requests? |
| `ApprovalGateModel` | `enabled` | `boolean` | Require approval |
| `ApprovalGateModel` | `pageSize` | `number` | How many approval request rows to fetch per page? |
| `ApprovalGateReview` | `itemActions` | `[ItemAction]` | Row actions |
| `ApprovalGateReview` | `itemClickEvent` | `event` | Row click |
| `ApprovalGateReview` | `reviewSlot` | `slot` | Review slot |
| `ApprovalGateReview` | `tableLook` | `string` | Review queue table style |
| `ApprovalGateReview` | `viewerRole` | `string` | Viewer's role |
| `ApprovalGateRasm` | `approveId` | `string` | Approve button id |
| `ApprovalGateRasm` | `approveRoles` | `[string]` | Roles that see Approve |
| `ApprovalGateRasm` | `cancelDenyId` | `string` | Cancel deny button id |
| `ApprovalGateRasm` | `confirmDenyId` | `string` | Confirm deny button id |
| `ApprovalGateRasm` | `denyId` | `string` | Deny button id |
| `ApprovalGateRasm` | `denyRoles` | `[string]` | Roles that see Deny |
| `ApprovalGateRasm` | `denyTitleId` | `string` | Deny title id |
| `ApprovalGateRasm` | `listId` | `string` | List id |
| `ApprovalGateRasm` | `notesFieldId` | `string` | Reason field id |
| `ApprovalGateRasm` | `overlayId` | `string` | Overlay id |
| `ApprovalGateRasm` | `pagerId` | `string` | Pager id |
| `ApprovalGateRasm` | `showView` | `boolean` | Show View |
| `ApprovalGateRasm` | `stateId` | `string` | State id |
| `ApprovalGateRasm` | `viewId` | `string` | View button id |
| `ApprovalGateRasm` | `viewRoles` | `[string]` | Roles that may view the subject |
| `ApprovalGateRasm` | `viewerRole` | `string` | Viewer's role |

### `std-circuit-breaker`

std-circuit-breaker as a Function: a circuit breaker split into a model and two views. ServiceNodeModel holds the closed, open and halfOpen states, the failure and success counts, the cooldown tick and the TIMEOUT emit, and announces every change as CIRCUIT_SCENE { scene }. ServiceNodeCircuitBreaker draws the scene as the web card; ServiceNodeRasm drives the Rasm kit blocks (alert, count texts, meter, reset button) from it. Both views hand a reset back as RESET_PRESSED.

```clojure
uses CircuitBreaker from "std/behaviors/std-circuit-breaker"
```

Entity: `ServiceNode` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ShieldIcon` | none | none |
| `AlertTriangleIcon` | none | none |
| `ActivityIcon` | none | none |
| `ServiceNodeLabel` | none | none |
| `ClosedStatusDot` | none | none |
| `OpenStatusDot` | none | none |
| `HalfOpenStatusDot` | none | none |
| `SuccessAlert` | none | none |
| `ErrorAlert` | none | none |
| `WarningAlert` | none | none |
| `FailuresStat` | none | none |
| `SuccessesStat` | none | none |
| `FailuresMeter` | none | none |
| `ResetButton` | none | `RESET_CLICK` |
| `CircuitDivider` | none | none |
| `StatsGrid` | none | none |
| `ServiceNodeModel` | `FAILURE`, `SUCCESS`, `TIMEOUT`, `RESET` | `TIMEOUT`, `CIRCUIT_SCENE` |
| `ServiceNodeCircuitBreaker` | `CIRCUIT_SCENE`, `RESET_CLICK` | `RESET_PRESSED` |
| `ServiceNodeRasm` | `CIRCUIT_SCENE`, `RESET_TAPPED` | `RASM_STATE_SET`, `RASM_TEXT_SET`, `RASM_PROGRESS_SET`, `RASM_PRESS_SET`, `RESET_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ShieldIcon` | `animation` | `string` | Animation |
| `ShieldIcon` | `ariaBusy` | `boolean` | Aria-busy |
| `ShieldIcon` | `ariaCurrent` | `string` | Aria-current |
| `ShieldIcon` | `ariaDescribedby` | `string` | Aria-describedby |
| `ShieldIcon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ShieldIcon` | `ariaHidden` | `boolean` | Aria-hidden |
| `ShieldIcon` | `ariaLabel` | `string` | Aria-label |
| `ShieldIcon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ShieldIcon` | `ariaLive` | `string` | Aria-live |
| `ShieldIcon` | `ariaPressed` | `string` | Aria-pressed |
| `ShieldIcon` | `ariaSelected` | `boolean` | Aria-selected |
| `ShieldIcon` | `className` | `string` | Class Name |
| `ShieldIcon` | `color` | `string` | Color |
| `ShieldIcon` | `dir` | `string` | Dir |
| `ShieldIcon` | `enter` | `string` | Enter |
| `ShieldIcon` | `enterDelay` | `number` | Enter Delay |
| `ShieldIcon` | `icon` | `icon` | Icon |
| `ShieldIcon` | `lang` | `string` | Lang |
| `ShieldIcon` | `name` | `string` | Name |
| `ShieldIcon` | `role` | `string` | Role |
| `ShieldIcon` | `size` | `string` | Size |
| `ShieldIcon` | `skeleton` | `string` | Skeleton |
| `ShieldIcon` | `strokeWidth` | `number` | Stroke Width |
| `ShieldIcon` | `style` | `Map<string,string>` | Style |
| `ShieldIcon` | `tabIndex` | `number` | Tab Index |
| `AlertTriangleIcon` | `animation` | `string` | Animation |
| `AlertTriangleIcon` | `ariaBusy` | `boolean` | Aria-busy |
| `AlertTriangleIcon` | `ariaCurrent` | `string` | Aria-current |
| `AlertTriangleIcon` | `ariaDescribedby` | `string` | Aria-describedby |
| `AlertTriangleIcon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `AlertTriangleIcon` | `ariaHidden` | `boolean` | Aria-hidden |
| `AlertTriangleIcon` | `ariaLabel` | `string` | Aria-label |
| `AlertTriangleIcon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `AlertTriangleIcon` | `ariaLive` | `string` | Aria-live |
| `AlertTriangleIcon` | `ariaPressed` | `string` | Aria-pressed |
| `AlertTriangleIcon` | `ariaSelected` | `boolean` | Aria-selected |
| `AlertTriangleIcon` | `className` | `string` | Class Name |
| `AlertTriangleIcon` | `color` | `string` | Color |
| `AlertTriangleIcon` | `dir` | `string` | Dir |
| `AlertTriangleIcon` | `enter` | `string` | Enter |
| `AlertTriangleIcon` | `enterDelay` | `number` | Enter Delay |
| `AlertTriangleIcon` | `icon` | `icon` | Icon |
| `AlertTriangleIcon` | `lang` | `string` | Lang |
| `AlertTriangleIcon` | `name` | `string` | Name |
| `AlertTriangleIcon` | `role` | `string` | Role |
| `AlertTriangleIcon` | `size` | `string` | Size |
| `AlertTriangleIcon` | `skeleton` | `string` | Skeleton |
| `AlertTriangleIcon` | `strokeWidth` | `number` | Stroke Width |
| `AlertTriangleIcon` | `style` | `Map<string,string>` | Style |
| `AlertTriangleIcon` | `tabIndex` | `number` | Tab Index |
| `ActivityIcon` | `animation` | `string` | Animation |
| `ActivityIcon` | `ariaBusy` | `boolean` | Aria-busy |
| `ActivityIcon` | `ariaCurrent` | `string` | Aria-current |
| `ActivityIcon` | `ariaDescribedby` | `string` | Aria-describedby |
| `ActivityIcon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ActivityIcon` | `ariaHidden` | `boolean` | Aria-hidden |
| `ActivityIcon` | `ariaLabel` | `string` | Aria-label |
| `ActivityIcon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ActivityIcon` | `ariaLive` | `string` | Aria-live |
| `ActivityIcon` | `ariaPressed` | `string` | Aria-pressed |
| `ActivityIcon` | `ariaSelected` | `boolean` | Aria-selected |
| `ActivityIcon` | `className` | `string` | Class Name |
| `ActivityIcon` | `color` | `string` | Color |
| `ActivityIcon` | `dir` | `string` | Dir |
| `ActivityIcon` | `enter` | `string` | Enter |
| `ActivityIcon` | `enterDelay` | `number` | Enter Delay |
| `ActivityIcon` | `icon` | `icon` | Icon |
| `ActivityIcon` | `lang` | `string` | Lang |
| `ActivityIcon` | `name` | `string` | Name |
| `ActivityIcon` | `role` | `string` | Role |
| `ActivityIcon` | `size` | `string` | Size |
| `ActivityIcon` | `skeleton` | `string` | Skeleton |
| `ActivityIcon` | `strokeWidth` | `number` | Stroke Width |
| `ActivityIcon` | `style` | `Map<string,string>` | Style |
| `ActivityIcon` | `tabIndex` | `number` | Tab Index |
| `ServiceNodeLabel` | `align` | `string` | Align |
| `ServiceNodeLabel` | `ariaBusy` | `boolean` | Aria-busy |
| `ServiceNodeLabel` | `ariaCurrent` | `string` | Aria-current |
| `ServiceNodeLabel` | `ariaDescribedby` | `string` | Aria-describedby |
| `ServiceNodeLabel` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ServiceNodeLabel` | `ariaHidden` | `boolean` | Aria-hidden |
| `ServiceNodeLabel` | `ariaLabel` | `string` | Aria-label |
| `ServiceNodeLabel` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ServiceNodeLabel` | `ariaLive` | `string` | Aria-live |
| `ServiceNodeLabel` | `ariaPressed` | `string` | Aria-pressed |
| `ServiceNodeLabel` | `ariaSelected` | `boolean` | Aria-selected |
| `ServiceNodeLabel` | `asProp` | `string` | As |
| `ServiceNodeLabel` | `children` | `node` | Children |
| `ServiceNodeLabel` | `className` | `string` | Class Name |
| `ServiceNodeLabel` | `color` | `string` | Color |
| `ServiceNodeLabel` | `content` | `node` | Content |
| `ServiceNodeLabel` | `dir` | `string` | Dir |
| `ServiceNodeLabel` | `enter` | `string` | Enter |
| `ServiceNodeLabel` | `enterDelay` | `number` | Enter Delay |
| `ServiceNodeLabel` | `format` | `string` | Format |
| `ServiceNodeLabel` | `lang` | `string` | Lang |
| `ServiceNodeLabel` | `level` | `number` | Level |
| `ServiceNodeLabel` | `overflow` | `string` | Overflow |
| `ServiceNodeLabel` | `role` | `string` | Role |
| `ServiceNodeLabel` | `size` | `string` | Size |
| `ServiceNodeLabel` | `skeleton` | `string` | Skeleton |
| `ServiceNodeLabel` | `style` | `Map<string,string>` | Style |
| `ServiceNodeLabel` | `tabIndex` | `number` | Tab Index |
| `ServiceNodeLabel` | `truncate` | `boolean` | Truncate |
| `ServiceNodeLabel` | `variant` | `string` | Variant |
| `ServiceNodeLabel` | `weight` | `string` | Weight |
| `ClosedStatusDot` | `ariaBusy` | `boolean` | Aria-busy |
| `ClosedStatusDot` | `ariaCurrent` | `string` | Aria-current |
| `ClosedStatusDot` | `ariaDescribedby` | `string` | Aria-describedby |
| `ClosedStatusDot` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ClosedStatusDot` | `ariaHidden` | `boolean` | Aria-hidden |
| `ClosedStatusDot` | `ariaLabel` | `string` | Aria-label |
| `ClosedStatusDot` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ClosedStatusDot` | `ariaLive` | `string` | Aria-live |
| `ClosedStatusDot` | `ariaPressed` | `string` | Aria-pressed |
| `ClosedStatusDot` | `ariaSelected` | `boolean` | Aria-selected |
| `ClosedStatusDot` | `className` | `string` | Class Name |
| `ClosedStatusDot` | `dir` | `string` | Dir |
| `ClosedStatusDot` | `enter` | `string` | Enter |
| `ClosedStatusDot` | `enterDelay` | `number` | Enter Delay |
| `ClosedStatusDot` | `label` | `string` | Label |
| `ClosedStatusDot` | `lang` | `string` | Lang |
| `ClosedStatusDot` | `pulse` | `boolean` | Pulse |
| `ClosedStatusDot` | `role` | `string` | Role |
| `ClosedStatusDot` | `size` | `string` | Size |
| `ClosedStatusDot` | `skeleton` | `string` | Skeleton |
| `ClosedStatusDot` | `status` | `string` | Status |
| `ClosedStatusDot` | `tabIndex` | `number` | Tab Index |
| `OpenStatusDot` | `ariaBusy` | `boolean` | Aria-busy |
| `OpenStatusDot` | `ariaCurrent` | `string` | Aria-current |
| `OpenStatusDot` | `ariaDescribedby` | `string` | Aria-describedby |
| `OpenStatusDot` | `ariaExpanded` | `boolean` | Aria-expanded |
| `OpenStatusDot` | `ariaHidden` | `boolean` | Aria-hidden |
| `OpenStatusDot` | `ariaLabel` | `string` | Aria-label |
| `OpenStatusDot` | `ariaLabelledby` | `string` | Aria-labelledby |
| `OpenStatusDot` | `ariaLive` | `string` | Aria-live |
| `OpenStatusDot` | `ariaPressed` | `string` | Aria-pressed |
| `OpenStatusDot` | `ariaSelected` | `boolean` | Aria-selected |
| `OpenStatusDot` | `className` | `string` | Class Name |
| `OpenStatusDot` | `dir` | `string` | Dir |
| `OpenStatusDot` | `enter` | `string` | Enter |
| `OpenStatusDot` | `enterDelay` | `number` | Enter Delay |
| `OpenStatusDot` | `label` | `string` | Label |
| `OpenStatusDot` | `lang` | `string` | Lang |
| `OpenStatusDot` | `pulse` | `boolean` | Pulse |
| `OpenStatusDot` | `role` | `string` | Role |
| `OpenStatusDot` | `size` | `string` | Size |
| `OpenStatusDot` | `skeleton` | `string` | Skeleton |
| `OpenStatusDot` | `status` | `string` | Status |
| `OpenStatusDot` | `tabIndex` | `number` | Tab Index |
| `HalfOpenStatusDot` | `ariaBusy` | `boolean` | Aria-busy |
| `HalfOpenStatusDot` | `ariaCurrent` | `string` | Aria-current |
| `HalfOpenStatusDot` | `ariaDescribedby` | `string` | Aria-describedby |
| `HalfOpenStatusDot` | `ariaExpanded` | `boolean` | Aria-expanded |
| `HalfOpenStatusDot` | `ariaHidden` | `boolean` | Aria-hidden |
| `HalfOpenStatusDot` | `ariaLabel` | `string` | Aria-label |
| `HalfOpenStatusDot` | `ariaLabelledby` | `string` | Aria-labelledby |
| `HalfOpenStatusDot` | `ariaLive` | `string` | Aria-live |
| `HalfOpenStatusDot` | `ariaPressed` | `string` | Aria-pressed |
| `HalfOpenStatusDot` | `ariaSelected` | `boolean` | Aria-selected |
| `HalfOpenStatusDot` | `className` | `string` | Class Name |
| `HalfOpenStatusDot` | `dir` | `string` | Dir |
| `HalfOpenStatusDot` | `enter` | `string` | Enter |
| `HalfOpenStatusDot` | `enterDelay` | `number` | Enter Delay |
| `HalfOpenStatusDot` | `label` | `string` | Label |
| `HalfOpenStatusDot` | `lang` | `string` | Lang |
| `HalfOpenStatusDot` | `pulse` | `boolean` | Pulse |
| `HalfOpenStatusDot` | `role` | `string` | Role |
| `HalfOpenStatusDot` | `size` | `string` | Size |
| `HalfOpenStatusDot` | `skeleton` | `string` | Skeleton |
| `HalfOpenStatusDot` | `status` | `string` | Status |
| `HalfOpenStatusDot` | `tabIndex` | `number` | Tab Index |
| `SuccessAlert` | `actions` | `node` | Actions |
| `SuccessAlert` | `ariaBusy` | `boolean` | Aria-busy |
| `SuccessAlert` | `ariaCurrent` | `string` | Aria-current |
| `SuccessAlert` | `ariaDescribedby` | `string` | Aria-describedby |
| `SuccessAlert` | `ariaExpanded` | `boolean` | Aria-expanded |
| `SuccessAlert` | `ariaHidden` | `boolean` | Aria-hidden |
| `SuccessAlert` | `ariaLabel` | `string` | Aria-label |
| `SuccessAlert` | `ariaLabelledby` | `string` | Aria-labelledby |
| `SuccessAlert` | `ariaLive` | `string` | Aria-live |
| `SuccessAlert` | `ariaPressed` | `string` | Aria-pressed |
| `SuccessAlert` | `ariaSelected` | `boolean` | Aria-selected |
| `SuccessAlert` | `children` | `node` | Children |
| `SuccessAlert` | `className` | `string` | Class Name |
| `SuccessAlert` | `dir` | `string` | Dir |
| `SuccessAlert` | `dismissEvent` | `event` | Dismiss Event |
| `SuccessAlert` | `dismissible` | `boolean` | Dismissible |
| `SuccessAlert` | `enter` | `string` | Enter |
| `SuccessAlert` | `enterDelay` | `number` | Enter Delay |
| `SuccessAlert` | `icon` | `icon` | Icon |
| `SuccessAlert` | `lang` | `string` | Lang |
| `SuccessAlert` | `message` | `string` | Message |
| `SuccessAlert` | `onClose` | `event` | On Close |
| `SuccessAlert` | `onDismiss` | `event` | On Dismiss |
| `SuccessAlert` | `role` | `string` | Role |
| `SuccessAlert` | `skeleton` | `string` | Skeleton |
| `SuccessAlert` | `tabIndex` | `number` | Tab Index |
| `SuccessAlert` | `title` | `string` | Title |
| `SuccessAlert` | `variant` | `string` | Variant |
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
| `WarningAlert` | `actions` | `node` | Actions |
| `WarningAlert` | `ariaBusy` | `boolean` | Aria-busy |
| `WarningAlert` | `ariaCurrent` | `string` | Aria-current |
| `WarningAlert` | `ariaDescribedby` | `string` | Aria-describedby |
| `WarningAlert` | `ariaExpanded` | `boolean` | Aria-expanded |
| `WarningAlert` | `ariaHidden` | `boolean` | Aria-hidden |
| `WarningAlert` | `ariaLabel` | `string` | Aria-label |
| `WarningAlert` | `ariaLabelledby` | `string` | Aria-labelledby |
| `WarningAlert` | `ariaLive` | `string` | Aria-live |
| `WarningAlert` | `ariaPressed` | `string` | Aria-pressed |
| `WarningAlert` | `ariaSelected` | `boolean` | Aria-selected |
| `WarningAlert` | `children` | `node` | Children |
| `WarningAlert` | `className` | `string` | Class Name |
| `WarningAlert` | `dir` | `string` | Dir |
| `WarningAlert` | `dismissEvent` | `event` | Dismiss Event |
| `WarningAlert` | `dismissible` | `boolean` | Dismissible |
| `WarningAlert` | `enter` | `string` | Enter |
| `WarningAlert` | `enterDelay` | `number` | Enter Delay |
| `WarningAlert` | `icon` | `icon` | Icon |
| `WarningAlert` | `lang` | `string` | Lang |
| `WarningAlert` | `message` | `string` | Message |
| `WarningAlert` | `onClose` | `event` | On Close |
| `WarningAlert` | `onDismiss` | `event` | On Dismiss |
| `WarningAlert` | `role` | `string` | Role |
| `WarningAlert` | `skeleton` | `string` | Skeleton |
| `WarningAlert` | `tabIndex` | `number` | Tab Index |
| `WarningAlert` | `title` | `string` | Title |
| `WarningAlert` | `variant` | `string` | Variant |
| `FailuresStat` | `ariaBusy` | `boolean` | Aria-busy |
| `FailuresStat` | `ariaCurrent` | `string` | Aria-current |
| `FailuresStat` | `ariaDescribedby` | `string` | Aria-describedby |
| `FailuresStat` | `ariaExpanded` | `boolean` | Aria-expanded |
| `FailuresStat` | `ariaHidden` | `boolean` | Aria-hidden |
| `FailuresStat` | `ariaLabel` | `string` | Aria-label |
| `FailuresStat` | `ariaLabelledby` | `string` | Aria-labelledby |
| `FailuresStat` | `ariaLive` | `string` | Aria-live |
| `FailuresStat` | `ariaPressed` | `string` | Aria-pressed |
| `FailuresStat` | `ariaSelected` | `boolean` | Aria-selected |
| `FailuresStat` | `className` | `string` | Class Name |
| `FailuresStat` | `clickEvent` | `string` | Click Event |
| `FailuresStat` | `compact` | `boolean` | Compact |
| `FailuresStat` | `dir` | `string` | Dir |
| `FailuresStat` | `enter` | `string` | Enter |
| `FailuresStat` | `enterDelay` | `number` | Enter Delay |
| `FailuresStat` | `error` | `ui-stat-display::StatDisplayError` | Error |
| `FailuresStat` | `format` | `string` | Format |
| `FailuresStat` | `icon` | `icon` | Icon |
| `FailuresStat` | `iconBg` | `string` | Icon Bg |
| `FailuresStat` | `iconColor` | `string` | Icon Color |
| `FailuresStat` | `isLoading` | `boolean` | Is Loading |
| `FailuresStat` | `label` | `string` | Label |
| `FailuresStat` | `lang` | `string` | Lang |
| `FailuresStat` | `look` | `string` | Look |
| `FailuresStat` | `max` | `number` | Max |
| `FailuresStat` | `prefix` | `string` | Prefix |
| `FailuresStat` | `role` | `string` | Role |
| `FailuresStat` | `size` | `string` | Size |
| `FailuresStat` | `skeleton` | `string` | Skeleton |
| `FailuresStat` | `sparklineData` | `[number]` | Sparkline Data |
| `FailuresStat` | `suffix` | `string` | Suffix |
| `FailuresStat` | `surface` | `string` | Surface |
| `FailuresStat` | `tabIndex` | `number` | Tab Index |
| `FailuresStat` | `target` | `number` | Target |
| `FailuresStat` | `trend` | `number` | Trend |
| `FailuresStat` | `trendFormat` | `string` | Trend Format |
| `FailuresStat` | `trendPolarity` | `string` | Trend Polarity |
| `FailuresStat` | `value` | `ui-stat-display::StringOrNumber` | Value |
| `FailuresStat` | `variant` | `string` | Variant |
| `SuccessesStat` | `ariaBusy` | `boolean` | Aria-busy |
| `SuccessesStat` | `ariaCurrent` | `string` | Aria-current |
| `SuccessesStat` | `ariaDescribedby` | `string` | Aria-describedby |
| `SuccessesStat` | `ariaExpanded` | `boolean` | Aria-expanded |
| `SuccessesStat` | `ariaHidden` | `boolean` | Aria-hidden |
| `SuccessesStat` | `ariaLabel` | `string` | Aria-label |
| `SuccessesStat` | `ariaLabelledby` | `string` | Aria-labelledby |
| `SuccessesStat` | `ariaLive` | `string` | Aria-live |
| `SuccessesStat` | `ariaPressed` | `string` | Aria-pressed |
| `SuccessesStat` | `ariaSelected` | `boolean` | Aria-selected |
| `SuccessesStat` | `className` | `string` | Class Name |
| `SuccessesStat` | `clickEvent` | `string` | Click Event |
| `SuccessesStat` | `compact` | `boolean` | Compact |
| `SuccessesStat` | `dir` | `string` | Dir |
| `SuccessesStat` | `enter` | `string` | Enter |
| `SuccessesStat` | `enterDelay` | `number` | Enter Delay |
| `SuccessesStat` | `error` | `ui-stat-display::StatDisplayError` | Error |
| `SuccessesStat` | `format` | `string` | Format |
| `SuccessesStat` | `icon` | `icon` | Icon |
| `SuccessesStat` | `iconBg` | `string` | Icon Bg |
| `SuccessesStat` | `iconColor` | `string` | Icon Color |
| `SuccessesStat` | `isLoading` | `boolean` | Is Loading |
| `SuccessesStat` | `label` | `string` | Label |
| `SuccessesStat` | `lang` | `string` | Lang |
| `SuccessesStat` | `look` | `string` | Look |
| `SuccessesStat` | `max` | `number` | Max |
| `SuccessesStat` | `prefix` | `string` | Prefix |
| `SuccessesStat` | `role` | `string` | Role |
| `SuccessesStat` | `size` | `string` | Size |
| `SuccessesStat` | `skeleton` | `string` | Skeleton |
| `SuccessesStat` | `sparklineData` | `[number]` | Sparkline Data |
| `SuccessesStat` | `suffix` | `string` | Suffix |
| `SuccessesStat` | `surface` | `string` | Surface |
| `SuccessesStat` | `tabIndex` | `number` | Tab Index |
| `SuccessesStat` | `target` | `number` | Target |
| `SuccessesStat` | `trend` | `number` | Trend |
| `SuccessesStat` | `trendFormat` | `string` | Trend Format |
| `SuccessesStat` | `trendPolarity` | `string` | Trend Polarity |
| `SuccessesStat` | `value` | `ui-stat-display::StringOrNumber` | Value |
| `SuccessesStat` | `variant` | `string` | Variant |
| `FailuresMeter` | `actions` | `[ui-meter::MeterActionsItem]` | Actions |
| `FailuresMeter` | `ariaBusy` | `boolean` | Aria-busy |
| `FailuresMeter` | `ariaCurrent` | `string` | Aria-current |
| `FailuresMeter` | `ariaDescribedby` | `string` | Aria-describedby |
| `FailuresMeter` | `ariaExpanded` | `boolean` | Aria-expanded |
| `FailuresMeter` | `ariaHidden` | `boolean` | Aria-hidden |
| `FailuresMeter` | `ariaLabel` | `string` | Aria-label |
| `FailuresMeter` | `ariaLabelledby` | `string` | Aria-labelledby |
| `FailuresMeter` | `ariaLive` | `string` | Aria-live |
| `FailuresMeter` | `ariaPressed` | `string` | Aria-pressed |
| `FailuresMeter` | `ariaSelected` | `boolean` | Aria-selected |
| `FailuresMeter` | `className` | `string` | Class Name |
| `FailuresMeter` | `dir` | `string` | Dir |
| `FailuresMeter` | `enter` | `string` | Enter |
| `FailuresMeter` | `enterDelay` | `number` | Enter Delay |
| `FailuresMeter` | `error` | `ui-meter::MeterError` | Error |
| `FailuresMeter` | `isLoading` | `boolean` | Is Loading |
| `FailuresMeter` | `label` | `string` | Label |
| `FailuresMeter` | `lang` | `string` | Lang |
| `FailuresMeter` | `max` | `number` | Max |
| `FailuresMeter` | `min` | `number` | Min |
| `FailuresMeter` | `role` | `string` | Role |
| `FailuresMeter` | `segments` | `number` | Segments |
| `FailuresMeter` | `showValue` | `boolean` | Show Value |
| `FailuresMeter` | `size` | `string` | Size |
| `FailuresMeter` | `skeleton` | `string` | Skeleton |
| `FailuresMeter` | `tabIndex` | `number` | Tab Index |
| `FailuresMeter` | `thresholds` | `[ui-meter::MeterThresholdsItem]` | Thresholds |
| `FailuresMeter` | `unit` | `string` | Unit |
| `FailuresMeter` | `value` | `number` | Value |
| `FailuresMeter` | `variant` | `string` | Variant |
| `FailuresMeter` | `viewerRole` | `string` | Viewer's role |
| `ResetButton` | `action` | `event` | Action |
| `ResetButton` | `actionPayload` | `ResetClickPayload` | Action Payload |
| `ResetButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ResetButton` | `ariaCurrent` | `string` | Aria-current |
| `ResetButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ResetButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ResetButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ResetButton` | `ariaLabel` | `string` | Aria-label |
| `ResetButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ResetButton` | `ariaLive` | `string` | Aria-live |
| `ResetButton` | `ariaPressed` | `string` | Aria-pressed |
| `ResetButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ResetButton` | `className` | `string` | Class Name |
| `ResetButton` | `dir` | `string` | Dir |
| `ResetButton` | `disabled` | `boolean` | Disabled |
| `ResetButton` | `enter` | `string` | Enter |
| `ResetButton` | `enterDelay` | `number` | Enter Delay |
| `ResetButton` | `href` | `string` | Href |
| `ResetButton` | `htmlType` | `string` | HTML Type |
| `ResetButton` | `icon` | `icon` | Icon |
| `ResetButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ResetButton` | `iconRight` | `icon` | Icon Right |
| `ResetButton` | `isLoading` | `boolean` | Is Loading |
| `ResetButton` | `label` | `string` | Label |
| `ResetButton` | `lang` | `string` | Lang |
| `ResetButton` | `role` | `string` | Role |
| `ResetButton` | `size` | `string` | Size |
| `ResetButton` | `skeleton` | `string` | Skeleton |
| `ResetButton` | `tabIndex` | `number` | Tab Index |
| `ResetButton` | `variant` | `string` | Variant |
| `CircuitDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `CircuitDivider` | `ariaCurrent` | `string` | Aria-current |
| `CircuitDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `CircuitDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CircuitDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `CircuitDivider` | `ariaLabel` | `string` | Aria-label |
| `CircuitDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CircuitDivider` | `ariaLive` | `string` | Aria-live |
| `CircuitDivider` | `ariaPressed` | `string` | Aria-pressed |
| `CircuitDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `CircuitDivider` | `className` | `string` | Class Name |
| `CircuitDivider` | `dir` | `string` | Dir |
| `CircuitDivider` | `enter` | `string` | Enter |
| `CircuitDivider` | `enterDelay` | `number` | Enter Delay |
| `CircuitDivider` | `label` | `string` | Label |
| `CircuitDivider` | `lang` | `string` | Lang |
| `CircuitDivider` | `orientation` | `string` | Orientation |
| `CircuitDivider` | `role` | `string` | Role |
| `CircuitDivider` | `skeleton` | `string` | Skeleton |
| `CircuitDivider` | `tabIndex` | `number` | Tab Index |
| `CircuitDivider` | `variant` | `string` | Variant |
| `StatsGrid` | `ariaBusy` | `boolean` | Aria-busy |
| `StatsGrid` | `ariaCurrent` | `string` | Aria-current |
| `StatsGrid` | `ariaDescribedby` | `string` | Aria-describedby |
| `StatsGrid` | `ariaExpanded` | `boolean` | Aria-expanded |
| `StatsGrid` | `ariaHidden` | `boolean` | Aria-hidden |
| `StatsGrid` | `ariaLabel` | `string` | Aria-label |
| `StatsGrid` | `ariaLabelledby` | `string` | Aria-labelledby |
| `StatsGrid` | `ariaLive` | `string` | Aria-live |
| `StatsGrid` | `ariaPressed` | `string` | Aria-pressed |
| `StatsGrid` | `ariaSelected` | `boolean` | Aria-selected |
| `StatsGrid` | `children` | `node` | Children |
| `StatsGrid` | `className` | `string` | Class Name |
| `StatsGrid` | `cols` | `number` | Cols |
| `StatsGrid` | `dir` | `string` | Dir |
| `StatsGrid` | `enter` | `string` | Enter |
| `StatsGrid` | `enterDelay` | `number` | Enter Delay |
| `StatsGrid` | `gap` | `string` | Gap |
| `StatsGrid` | `lang` | `string` | Lang |
| `StatsGrid` | `maxCols` | `number` | Max Cols |
| `StatsGrid` | `minChildWidth` | `ui-simple-grid::StringOrNumber` | Min Child Width |
| `StatsGrid` | `role` | `string` | Role |
| `StatsGrid` | `skeleton` | `string` | Skeleton |
| `StatsGrid` | `tabIndex` | `number` | Tab Index |
| `ServiceNodeModel` | `cooldownMs` | `number` | Cooldown (ms) |
| `ServiceNodeModel` | `failureThreshold` | `number` | Failure threshold |
| `ServiceNodeCircuitBreaker` | `statLook` | `string` | Stat display look |
| `ServiceNodeRasm` | `alertId` | `string` | Alert id |
| `ServiceNodeRasm` | `closedBody` | `MessageKey` | Closed message |
| `ServiceNodeRasm` | `closedTitle` | `MessageKey` | Closed title |
| `ServiceNodeRasm` | `failuresTextId` | `string` | Failures text id |
| `ServiceNodeRasm` | `halfOpenBody` | `MessageKey` | Half-open message |
| `ServiceNodeRasm` | `halfOpenTitle` | `MessageKey` | Half-open title |
| `ServiceNodeRasm` | `meterId` | `string` | Meter id |
| `ServiceNodeRasm` | `openBody` | `MessageKey` | Open message |
| `ServiceNodeRasm` | `openTitle` | `MessageKey` | Open title |
| `ServiceNodeRasm` | `resetId` | `string` | Reset id |
| `ServiceNodeRasm` | `successesTextId` | `string` | Successes text id |

### `std-cooldown`

ability/action cooldown primitive; START begins the countdown, READY fires when it expires.

```clojure
uses Cooldown from "std/behaviors/std-cooldown"
```

Entity: `CooldownRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Cooldown` | `START`, `EXPIRE` | `CooldownReady`, `EXPIRE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Cooldown` | `defaultDurationMs` | `number` | Default cooldown duration (ms) |

### `std-debounce`

collapse a burst of INPUTs into one SETTLED emitted after quietMs without a new INPUT. maxWaitMs bounds how long a steady burst may postpone it (0 = unbounded). Replaces the retired async/debounce and os/debounce operators.

```clojure
uses Debounce from "std/behaviors/std-debounce"
```

Entity: `DebounceBurst` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Debounce` | `INPUT`, `CANCEL`, `TIMER_DUE` | `SETTLED`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Debounce` | `maxWaitMs` | `number` | Longest postponement (ms) |
| `Debounce` | `quietMs` | `number` | Quiet period (ms) |

### `std-delay`

wait a declared number of milliseconds, then emit one event. START arms the deadline, CANCEL disarms it, ELAPSED fires once when the deadline passes. Replaces the retired async/delay operator. A START or CANCEL carrying a key arms or disarms that key's own deadline instead, in either state, so one timer serves many waits at once (a server's open connections); each fires ELAPSED { key, waitedMs } once it passes. A keyless START, CANCEL and ELAPSED are the single timer, unchanged. The trait rests in idle with nothing armed, waiting with the single timer armed, keyed with keyed deadlines armed and keyedWaiting with both; its two deadline ticks fire only at an armed instant (EXEC-TICK-9), so a timer nothing armed never ticks.

```clojure
uses Delay from "std/behaviors/std-delay"
```

Entity: `DelayTimer` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Delay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Delay` | `delayMs` | `number` | Delay (ms) |

### `std-dependency-waves`

the publish order and parallel waves of a dependency graph, as data. WAVES_REQUEST carries nodes { name, deps }; a dep naming no node is ignored. WAVES_ANSWERED returns order (every node after each of its deps, ties by name) and waves (a node sits one wave after its deepest dep, so a wave's nodes can run at once; names sorted). A dependency cycle answers WAVES_CYCLE instead, one entry per cycle, its members sorted and joined by ' <-> '. Levels settle in one round per node; a level that reaches the node count means a cycle. An acyclic graph closes reach in one pass in level order. A cyclic one names its cycles by repeated forward-colour and backward-search passes over index arrays (strongly connected components of two or more nodes, no recursion), at most one pass per node. No cap on path length or node count.

```clojure
uses DependencyWaves from "std/behaviors/std-dependency-waves"
```

Entity: `WavesRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Waves` | `WAVES_REQUEST`, `WAVES_COMPUTED` | `WAVES_COMPUTED`, `WAVES_ANSWERED`, `WAVES_CYCLE` |

### `std-game-clock`

fixed-timestep authoritative clock games compose to drive time; emits GameClockTicked every 100ms while running.

```clojure
uses GameClock from "std/behaviors/std-game-clock"
```

Entity: `GameClockRecord` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GameClock` | `PAUSE`, `RESUME` | `GameClockTicked` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GameClock` | `autoStart` | `boolean` | Auto-start clock |

### `std-job-runner`

a generic one-at-a-time job runner over a composed std-queue; it knows nothing about what a job does. SCHEDULE { job, when: "now" | "tonight", nightly? } enqueues the job on nowQueue or nightQueue (nightly also stores a template row in templateQueue, never dequeued, and copies its id onto the job as templateId) and answers SCHEDULED { jobId, when, position, templateId }; a "now" job starts at once when the runner is idle. A "tonight" job starts only on WINDOW_TICK, which the app sends from its own literal cron tick (a tick interval cannot be a knob): when idle it first re-queues every template whose lastRunAt is older than refillAfterHours into nightQueue (setting the template's lastRunAt to now), then leases a night job, else a now job. A leased job emits JOB_RUN { job, attempt } (attempt above 1 means a resumed job: the handler must resume, not restart, and skip work already persisted for job.id) and the runner waits: RUN_DONE completes it on the queue, RUN_FAILED fails it, and either ends with JOB_FINISHED { jobId, kind, label, ownerEmail, status completed | failed | dead, result, resultUrl, attempts, error, stage } (dead = the queue's JOB_GAVE_UP after maxAttempts takeovers); resultUrl and finishedAt are written onto the job row. Two literal [background] ticks run on the server with no client open: while running, every 60 s the runner first checks runTimeoutMs (above 0 and the job has run that long: FAIL on the queue with error run_timeout, then JOB_FINISHED status failed, stage timeout, error run_timeout; a later RUN_DONE or RUN_FAILED is stale and ignored) and otherwise RENEWs the job's lease (LEASE_LOST on a renew or a settle means a takeover owns the job now, so the runner goes idle and emits nothing for it); while idle, every 15 s it leases the now queue, so an expired now lease is taken over after a crash. The 60 s renew interval is a literal and must stay below leaseMs. CANCEL_JOB { jobId } cancels an unclaimed job (JOB_CANCELLED passes through); STOP_NIGHTLY { templateId } deletes the template row (NIGHTLY_STOPPED). Any storage failure answers RUNNER_FAILED { op, error }. Everything is rows, so a restarted server resumes at the next tick. SCHEDULE, CANCEL_JOB and STOP_NIGHTLY run one at a time: one that arrives while another is in flight answers RUNNER_FAILED op schedule/cancel/stop-nightly. The queue's cursor entity is shared by its four traits, so the app should not drive another queue op on the same instance.

```clojure
uses JobRunner from "std/behaviors/std-job-runner"
```

Entity: `SchedulerState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `JobRunnerProducer` | `ENQUEUE`, `EnqCreated`, `EnqAheadLoaded`, `EnqFailed`, `CANCEL`, `CancelJobLoaded`, `CancelClaimed`, `CancelDeleted`, `CancelFailed` | `JOB_ENQUEUED`, `JOB_CANCELLED`, `QUEUE_FAILED`, `EnqCreated`, `EnqAheadLoaded`, `EnqFailed`, `CancelJobLoaded`, `CancelClaimed`, `CancelDeleted`, `CancelFailed` |
| `JobRefillProducer` | `ENQUEUE`, `EnqCreated`, `EnqAheadLoaded`, `EnqFailed`, `CANCEL`, `CancelJobLoaded`, `CancelClaimed`, `CancelDeleted`, `CancelFailed` | `JOB_ENQUEUED`, `JOB_CANCELLED`, `QUEUE_FAILED`, `EnqCreated`, `EnqAheadLoaded`, `EnqFailed`, `CancelJobLoaded`, `CancelClaimed`, `CancelDeleted`, `CancelFailed` |
| `JobRunnerConsumer` | `DEQUEUE`, `DeqTopLoaded`, `DeqCandLoaded`, `DeqGaveUpClaimed`, `DeqGaveUp`, `DeqClaimed`, `DeqMarked`, `DeqFailed`, `DeqSlotLoaded`, `DeqHealed` | `JOB_DEQUEUED`, `JOB_GAVE_UP`, `QUEUE_EMPTY`, `QUEUE_FAILED`, `DeqTopLoaded`, `DeqCandLoaded`, `DeqClaimed`, `DeqMarked`, `DeqSlotLoaded`, `DeqHealed`, `DeqGaveUpClaimed`, `DeqGaveUp`, `DeqFailed` |
| `JobRunnerFinisher` | `COMPLETE`, `FAIL`, `FinJobLoaded`, `FinWon`, `FinMarked`, `FinFailed` | `JOB_COMPLETED`, `JOB_FAILED`, `LEASE_LOST`, `QUEUE_FAILED`, `FinJobLoaded`, `FinWon`, `FinMarked`, `FinFailed` |
| `JobRunnerRenewer` | `RENEW`, `RenewJobLoaded`, `RenewMarked`, `RenewFailed` | `LEASE_RENEWED`, `LEASE_LOST`, `QUEUE_FAILED`, `RenewJobLoaded`, `RenewMarked`, `RenewFailed` |
| `JobScheduler` | `SCHEDULE`, `CANCEL_JOB`, `STOP_NIGHTLY`, `SchedEnqueued`, `SchedQueueFailed`, `SchedJobLoaded`, `TemplateStored`, `SchedStepFailed`, `SchedCancelled`, `TemplateDeleted` | `SCHEDULED`, `JOB_CANCELLED`, `NIGHTLY_STOPPED`, `RUNNER_FAILED`, `SCHED_ENQUEUE`, `SCHED_CANCEL`, `RUN_KICK`, `SchedJobLoaded`, `TemplateStored`, `TemplateDeleted`, `SchedStepFailed` |
| `JobRunner` | `WINDOW_TICK`, `RUN_KICK`, `POLL_DUE`, `RUN_DONE`, `RUN_FAILED`, `DueLoaded`, `RefillEnqueued`, `TemplateTouched`, `RefillFailed`, `RefillQueueFailed`, `JobLeased`, `QueueEmpty`, `JobGaveUp`, `DeadMarked`, `ConsumerFailed`, `RENEW_DUE`, `LeaseLost`, `RenewerFailed`, `JobCompleted`, `JobFailed`, `FinisherFailed`, `Finalized`, `FinalizeFailed` | `JOB_RUN`, `JOB_FINISHED`, `RUNNER_FAILED`, `RQ_DEQUEUE`, `RQ_COMPLETE`, `RQ_FAIL`, `RQ_RENEW`, `REFILL_ENQUEUE`, `RENEW_DUE`, `POLL_DUE`, `DueLoaded`, `TemplateTouched`, `DeadMarked`, `Finalized`, `RefillFailed`, `FinalizeFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `JobRunnerProducer` | `jobEntity` | `entity` | Job entity |
| `JobRefillProducer` | `jobEntity` | `entity` | Job entity |
| `JobRunnerConsumer` | `jobEntity` | `entity` | Job entity |
| `JobRunnerConsumer` | `leaseMs` | `number` | Lease length (ms) |
| `JobRunnerConsumer` | `maxAttempts` | `number` | Maximum attempts |
| `JobRunnerFinisher` | `jobEntity` | `entity` | Job entity |
| `JobRunnerRenewer` | `jobEntity` | `entity` | Job entity |
| `JobRunnerRenewer` | `leaseMs` | `number` | Lease length (ms) |
| `JobScheduler` | `jobEntity` | `entity` | Job entity |
| `JobScheduler` | `nightQueue` | `string` | Night queue |
| `JobScheduler` | `nowQueue` | `string` | Now queue |
| `JobScheduler` | `templateQueue` | `string` | Template queue |
| `JobRunner` | `jobEntity` | `entity` | Job entity |
| `JobRunner` | `nightQueue` | `string` | Night queue |
| `JobRunner` | `nowQueue` | `string` | Now queue |
| `JobRunner` | `refillAfterHours` | `number` | Refill after (hours) |
| `JobRunner` | `runTimeoutMs` | `number` | Run timeout (ms) |
| `JobRunner` | `templateQueue` | `string` | Template queue |

### `std-join-all`

count the outcomes of a fan-out. The caller starts N keyed asks and sends START with the keys it started; each ITEM_SUCCEEDED or ITEM_FAILED settles one key once (a repeat or an unknown key is ignored). With failFast on, the first failure ends the join with JOIN_FAILED; with it off, the join waits for every key and fails if any failed. All succeeded emits JOINED. Replaces the retired async/all operator.

```clojure
uses JoinAll from "std/behaviors/std-join-all"
```

Entity: `JoinRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `JoinAll` | `START`, `ITEM_SUCCEEDED`, `ITEM_FAILED`, `CANCEL` | `JOINED`, `JOIN_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `JoinAll` | `failFast` | `boolean` | Fail on the first failure? |

### `std-knowledge-loop`

generic epistemic-loop / decision-gate machinery. Use when a user voices that a claim, hypothesis, or fix needs to be varied, predicted, falsified, independently checked, and calibrated before it is trusted (root-cause investigation, hypothesis testing, a fix that needs sign-off before it ships, a claim that needs a second opinion). The topology (vary -> compare -> hypothesize -> predict -> falsify -> verify -> generalize -> isolate & intervene -> compose -> calibrate -> select next target -> vary again) is fixed and never re-authored per domain. Each gate is announced: entering falsification emits FalsificationRequested, entering verification emits VerificationRequested, entering calibration emits CalibrationRequested (all carry the claim's title + candidateStructure). Who answers a gate is the consumer's call: with manualFalsification / manualVerification on (the default) the atom renders Survived/Failed and Checks-agree/Checks-disagree buttons and a person judges; a consumer that can compute the verdict sets the knob off, authors a sibling trait that listens for the *Requested event, does the domain check, and emits its result, then overrides listens {} at the call site to route that result into SURVIVED/FAILED or CHECKS_AGREE/CHECKS_DISAGREE — the `when` guard on that route IS the consumer's definition of what the gate means (e.g. ReproCheck.REPRO_RESULT -> SURVIVED when (>= ?passRate 0.95)). Calibration is enforced by the atom itself: a submitted numeric score is checked against reliabilityThreshold. On a claim clearing calibration, emits LoopConcluded (title, reliabilityScore) so a composing host can act on the validated result.

```clojure
uses KnowledgeLoop from "std/behaviors/std-knowledge-loop"
```

Entity: `KnowledgeClaim` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoopTitle` | none | none |
| `AwaitingFalsificationText` | none | none |
| `AwaitingVerificationText` | none | none |
| `LoopDivider` | none | none |
| `SurvivedButton` | none | `SURVIVED` |
| `FailedButton` | none | `FAILED` |
| `ChecksAgreeButton` | none | `CHECKS_AGREE` |
| `ChecksDisagreeButton` | none | `CHECKS_DISAGREE` |
| `MeasureDifferenceButton` | none | `MEASURE_DIFFERENCE` |
| `FormGuessButton` | none | `FORM_GUESS` |
| `ExtrapolateButton` | none | `EXTRAPOLATE` |
| `StripToEssentialsButton` | none | `STRIP_TO_ESSENTIALS` |
| `FindCauseButton` | none | `FIND_AND_CONTROL_CAUSE` |
| `CombineButton` | none | `COMBINE_WITH_TRUSTED` |
| `ChooseNextTargetButton` | none | `CHOOSE_NEXT_TARGET` |
| `KnowledgeLoop` | `KnowledgeLoopLoadFailed`, `CHANGE_CONDITION`, `MEASURE_DIFFERENCE`, `FORM_GUESS`, `EXTRAPOLATE`, `SURVIVED`, `FAILED`, `CHECKS_AGREE`, `CHECKS_DISAGREE`, `STRIP_TO_ESSENTIALS`, `FIND_AND_CONTROL_CAUSE`, `COMBINE_WITH_TRUSTED`, `CONFIRM_SCORE`, `CANCEL_SCORE`, `CHOOSE_NEXT_TARGET` | `KnowledgeLoopLoadFailed`, `FalsificationRequested`, `VerificationRequested`, `CalibrationRequested`, `LoopConcluded` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LoopTitle` | `align` | `string` | Align |
| `LoopTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `LoopTitle` | `ariaCurrent` | `string` | Aria-current |
| `LoopTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `LoopTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `LoopTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `LoopTitle` | `ariaLabel` | `string` | Aria-label |
| `LoopTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `LoopTitle` | `ariaLive` | `string` | Aria-live |
| `LoopTitle` | `ariaPressed` | `string` | Aria-pressed |
| `LoopTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `LoopTitle` | `asProp` | `string` | As |
| `LoopTitle` | `children` | `node` | Children |
| `LoopTitle` | `className` | `string` | Class Name |
| `LoopTitle` | `color` | `string` | Color |
| `LoopTitle` | `content` | `node` | Content |
| `LoopTitle` | `dir` | `string` | Dir |
| `LoopTitle` | `enter` | `string` | Enter |
| `LoopTitle` | `enterDelay` | `number` | Enter Delay |
| `LoopTitle` | `format` | `string` | Format |
| `LoopTitle` | `lang` | `string` | Lang |
| `LoopTitle` | `level` | `number` | Level |
| `LoopTitle` | `overflow` | `string` | Overflow |
| `LoopTitle` | `role` | `string` | Role |
| `LoopTitle` | `size` | `string` | Size |
| `LoopTitle` | `skeleton` | `string` | Skeleton |
| `LoopTitle` | `style` | `Map<string,string>` | Style |
| `LoopTitle` | `tabIndex` | `number` | Tab Index |
| `LoopTitle` | `truncate` | `boolean` | Truncate |
| `LoopTitle` | `variant` | `string` | Variant |
| `LoopTitle` | `weight` | `string` | Weight |
| `AwaitingFalsificationText` | `align` | `string` | Align |
| `AwaitingFalsificationText` | `ariaBusy` | `boolean` | Aria-busy |
| `AwaitingFalsificationText` | `ariaCurrent` | `string` | Aria-current |
| `AwaitingFalsificationText` | `ariaDescribedby` | `string` | Aria-describedby |
| `AwaitingFalsificationText` | `ariaExpanded` | `boolean` | Aria-expanded |
| `AwaitingFalsificationText` | `ariaHidden` | `boolean` | Aria-hidden |
| `AwaitingFalsificationText` | `ariaLabel` | `string` | Aria-label |
| `AwaitingFalsificationText` | `ariaLabelledby` | `string` | Aria-labelledby |
| `AwaitingFalsificationText` | `ariaLive` | `string` | Aria-live |
| `AwaitingFalsificationText` | `ariaPressed` | `string` | Aria-pressed |
| `AwaitingFalsificationText` | `ariaSelected` | `boolean` | Aria-selected |
| `AwaitingFalsificationText` | `asProp` | `string` | As |
| `AwaitingFalsificationText` | `children` | `node` | Children |
| `AwaitingFalsificationText` | `className` | `string` | Class Name |
| `AwaitingFalsificationText` | `color` | `string` | Color |
| `AwaitingFalsificationText` | `content` | `node` | Content |
| `AwaitingFalsificationText` | `dir` | `string` | Dir |
| `AwaitingFalsificationText` | `enter` | `string` | Enter |
| `AwaitingFalsificationText` | `enterDelay` | `number` | Enter Delay |
| `AwaitingFalsificationText` | `format` | `string` | Format |
| `AwaitingFalsificationText` | `lang` | `string` | Lang |
| `AwaitingFalsificationText` | `level` | `number` | Level |
| `AwaitingFalsificationText` | `overflow` | `string` | Overflow |
| `AwaitingFalsificationText` | `role` | `string` | Role |
| `AwaitingFalsificationText` | `size` | `string` | Size |
| `AwaitingFalsificationText` | `skeleton` | `string` | Skeleton |
| `AwaitingFalsificationText` | `style` | `Map<string,string>` | Style |
| `AwaitingFalsificationText` | `tabIndex` | `number` | Tab Index |
| `AwaitingFalsificationText` | `truncate` | `boolean` | Truncate |
| `AwaitingFalsificationText` | `variant` | `string` | Variant |
| `AwaitingFalsificationText` | `weight` | `string` | Weight |
| `AwaitingVerificationText` | `align` | `string` | Align |
| `AwaitingVerificationText` | `ariaBusy` | `boolean` | Aria-busy |
| `AwaitingVerificationText` | `ariaCurrent` | `string` | Aria-current |
| `AwaitingVerificationText` | `ariaDescribedby` | `string` | Aria-describedby |
| `AwaitingVerificationText` | `ariaExpanded` | `boolean` | Aria-expanded |
| `AwaitingVerificationText` | `ariaHidden` | `boolean` | Aria-hidden |
| `AwaitingVerificationText` | `ariaLabel` | `string` | Aria-label |
| `AwaitingVerificationText` | `ariaLabelledby` | `string` | Aria-labelledby |
| `AwaitingVerificationText` | `ariaLive` | `string` | Aria-live |
| `AwaitingVerificationText` | `ariaPressed` | `string` | Aria-pressed |
| `AwaitingVerificationText` | `ariaSelected` | `boolean` | Aria-selected |
| `AwaitingVerificationText` | `asProp` | `string` | As |
| `AwaitingVerificationText` | `children` | `node` | Children |
| `AwaitingVerificationText` | `className` | `string` | Class Name |
| `AwaitingVerificationText` | `color` | `string` | Color |
| `AwaitingVerificationText` | `content` | `node` | Content |
| `AwaitingVerificationText` | `dir` | `string` | Dir |
| `AwaitingVerificationText` | `enter` | `string` | Enter |
| `AwaitingVerificationText` | `enterDelay` | `number` | Enter Delay |
| `AwaitingVerificationText` | `format` | `string` | Format |
| `AwaitingVerificationText` | `lang` | `string` | Lang |
| `AwaitingVerificationText` | `level` | `number` | Level |
| `AwaitingVerificationText` | `overflow` | `string` | Overflow |
| `AwaitingVerificationText` | `role` | `string` | Role |
| `AwaitingVerificationText` | `size` | `string` | Size |
| `AwaitingVerificationText` | `skeleton` | `string` | Skeleton |
| `AwaitingVerificationText` | `style` | `Map<string,string>` | Style |
| `AwaitingVerificationText` | `tabIndex` | `number` | Tab Index |
| `AwaitingVerificationText` | `truncate` | `boolean` | Truncate |
| `AwaitingVerificationText` | `variant` | `string` | Variant |
| `AwaitingVerificationText` | `weight` | `string` | Weight |
| `LoopDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `LoopDivider` | `ariaCurrent` | `string` | Aria-current |
| `LoopDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `LoopDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `LoopDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `LoopDivider` | `ariaLabel` | `string` | Aria-label |
| `LoopDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `LoopDivider` | `ariaLive` | `string` | Aria-live |
| `LoopDivider` | `ariaPressed` | `string` | Aria-pressed |
| `LoopDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `LoopDivider` | `className` | `string` | Class Name |
| `LoopDivider` | `dir` | `string` | Dir |
| `LoopDivider` | `enter` | `string` | Enter |
| `LoopDivider` | `enterDelay` | `number` | Enter Delay |
| `LoopDivider` | `label` | `string` | Label |
| `LoopDivider` | `lang` | `string` | Lang |
| `LoopDivider` | `orientation` | `string` | Orientation |
| `LoopDivider` | `role` | `string` | Role |
| `LoopDivider` | `skeleton` | `string` | Skeleton |
| `LoopDivider` | `tabIndex` | `number` | Tab Index |
| `LoopDivider` | `variant` | `string` | Variant |
| `SurvivedButton` | `action` | `event` | Action |
| `SurvivedButton` | `actionPayload` | `SurvivedPayload` | Action Payload |
| `SurvivedButton` | `ariaBusy` | `boolean` | Aria-busy |
| `SurvivedButton` | `ariaCurrent` | `string` | Aria-current |
| `SurvivedButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `SurvivedButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `SurvivedButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `SurvivedButton` | `ariaLabel` | `string` | Aria-label |
| `SurvivedButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `SurvivedButton` | `ariaLive` | `string` | Aria-live |
| `SurvivedButton` | `ariaPressed` | `string` | Aria-pressed |
| `SurvivedButton` | `ariaSelected` | `boolean` | Aria-selected |
| `SurvivedButton` | `className` | `string` | Class Name |
| `SurvivedButton` | `dir` | `string` | Dir |
| `SurvivedButton` | `disabled` | `boolean` | Disabled |
| `SurvivedButton` | `enter` | `string` | Enter |
| `SurvivedButton` | `enterDelay` | `number` | Enter Delay |
| `SurvivedButton` | `href` | `string` | Href |
| `SurvivedButton` | `htmlType` | `string` | HTML Type |
| `SurvivedButton` | `icon` | `icon` | Icon |
| `SurvivedButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `SurvivedButton` | `iconRight` | `icon` | Icon Right |
| `SurvivedButton` | `isLoading` | `boolean` | Is Loading |
| `SurvivedButton` | `label` | `string` | Label |
| `SurvivedButton` | `lang` | `string` | Lang |
| `SurvivedButton` | `role` | `string` | Role |
| `SurvivedButton` | `size` | `string` | Size |
| `SurvivedButton` | `skeleton` | `string` | Skeleton |
| `SurvivedButton` | `tabIndex` | `number` | Tab Index |
| `SurvivedButton` | `variant` | `string` | Variant |
| `FailedButton` | `action` | `event` | Action |
| `FailedButton` | `actionPayload` | `FailedPayload` | Action Payload |
| `FailedButton` | `ariaBusy` | `boolean` | Aria-busy |
| `FailedButton` | `ariaCurrent` | `string` | Aria-current |
| `FailedButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `FailedButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `FailedButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `FailedButton` | `ariaLabel` | `string` | Aria-label |
| `FailedButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `FailedButton` | `ariaLive` | `string` | Aria-live |
| `FailedButton` | `ariaPressed` | `string` | Aria-pressed |
| `FailedButton` | `ariaSelected` | `boolean` | Aria-selected |
| `FailedButton` | `className` | `string` | Class Name |
| `FailedButton` | `dir` | `string` | Dir |
| `FailedButton` | `disabled` | `boolean` | Disabled |
| `FailedButton` | `enter` | `string` | Enter |
| `FailedButton` | `enterDelay` | `number` | Enter Delay |
| `FailedButton` | `href` | `string` | Href |
| `FailedButton` | `htmlType` | `string` | HTML Type |
| `FailedButton` | `icon` | `icon` | Icon |
| `FailedButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `FailedButton` | `iconRight` | `icon` | Icon Right |
| `FailedButton` | `isLoading` | `boolean` | Is Loading |
| `FailedButton` | `label` | `string` | Label |
| `FailedButton` | `lang` | `string` | Lang |
| `FailedButton` | `role` | `string` | Role |
| `FailedButton` | `size` | `string` | Size |
| `FailedButton` | `skeleton` | `string` | Skeleton |
| `FailedButton` | `tabIndex` | `number` | Tab Index |
| `FailedButton` | `variant` | `string` | Variant |
| `ChecksAgreeButton` | `action` | `event` | Action |
| `ChecksAgreeButton` | `actionPayload` | `ChecksAgreePayload` | Action Payload |
| `ChecksAgreeButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ChecksAgreeButton` | `ariaCurrent` | `string` | Aria-current |
| `ChecksAgreeButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ChecksAgreeButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ChecksAgreeButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ChecksAgreeButton` | `ariaLabel` | `string` | Aria-label |
| `ChecksAgreeButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ChecksAgreeButton` | `ariaLive` | `string` | Aria-live |
| `ChecksAgreeButton` | `ariaPressed` | `string` | Aria-pressed |
| `ChecksAgreeButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ChecksAgreeButton` | `className` | `string` | Class Name |
| `ChecksAgreeButton` | `dir` | `string` | Dir |
| `ChecksAgreeButton` | `disabled` | `boolean` | Disabled |
| `ChecksAgreeButton` | `enter` | `string` | Enter |
| `ChecksAgreeButton` | `enterDelay` | `number` | Enter Delay |
| `ChecksAgreeButton` | `href` | `string` | Href |
| `ChecksAgreeButton` | `htmlType` | `string` | HTML Type |
| `ChecksAgreeButton` | `icon` | `icon` | Icon |
| `ChecksAgreeButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ChecksAgreeButton` | `iconRight` | `icon` | Icon Right |
| `ChecksAgreeButton` | `isLoading` | `boolean` | Is Loading |
| `ChecksAgreeButton` | `label` | `string` | Label |
| `ChecksAgreeButton` | `lang` | `string` | Lang |
| `ChecksAgreeButton` | `role` | `string` | Role |
| `ChecksAgreeButton` | `size` | `string` | Size |
| `ChecksAgreeButton` | `skeleton` | `string` | Skeleton |
| `ChecksAgreeButton` | `tabIndex` | `number` | Tab Index |
| `ChecksAgreeButton` | `variant` | `string` | Variant |
| `ChecksDisagreeButton` | `action` | `event` | Action |
| `ChecksDisagreeButton` | `actionPayload` | `ChecksDisagreePayload` | Action Payload |
| `ChecksDisagreeButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ChecksDisagreeButton` | `ariaCurrent` | `string` | Aria-current |
| `ChecksDisagreeButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ChecksDisagreeButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ChecksDisagreeButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ChecksDisagreeButton` | `ariaLabel` | `string` | Aria-label |
| `ChecksDisagreeButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ChecksDisagreeButton` | `ariaLive` | `string` | Aria-live |
| `ChecksDisagreeButton` | `ariaPressed` | `string` | Aria-pressed |
| `ChecksDisagreeButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ChecksDisagreeButton` | `className` | `string` | Class Name |
| `ChecksDisagreeButton` | `dir` | `string` | Dir |
| `ChecksDisagreeButton` | `disabled` | `boolean` | Disabled |
| `ChecksDisagreeButton` | `enter` | `string` | Enter |
| `ChecksDisagreeButton` | `enterDelay` | `number` | Enter Delay |
| `ChecksDisagreeButton` | `href` | `string` | Href |
| `ChecksDisagreeButton` | `htmlType` | `string` | HTML Type |
| `ChecksDisagreeButton` | `icon` | `icon` | Icon |
| `ChecksDisagreeButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ChecksDisagreeButton` | `iconRight` | `icon` | Icon Right |
| `ChecksDisagreeButton` | `isLoading` | `boolean` | Is Loading |
| `ChecksDisagreeButton` | `label` | `string` | Label |
| `ChecksDisagreeButton` | `lang` | `string` | Lang |
| `ChecksDisagreeButton` | `role` | `string` | Role |
| `ChecksDisagreeButton` | `size` | `string` | Size |
| `ChecksDisagreeButton` | `skeleton` | `string` | Skeleton |
| `ChecksDisagreeButton` | `tabIndex` | `number` | Tab Index |
| `ChecksDisagreeButton` | `variant` | `string` | Variant |
| `MeasureDifferenceButton` | `action` | `event` | Action |
| `MeasureDifferenceButton` | `actionPayload` | `MeasureDifferencePayload` | Action Payload |
| `MeasureDifferenceButton` | `ariaBusy` | `boolean` | Aria-busy |
| `MeasureDifferenceButton` | `ariaCurrent` | `string` | Aria-current |
| `MeasureDifferenceButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `MeasureDifferenceButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `MeasureDifferenceButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `MeasureDifferenceButton` | `ariaLabel` | `string` | Aria-label |
| `MeasureDifferenceButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `MeasureDifferenceButton` | `ariaLive` | `string` | Aria-live |
| `MeasureDifferenceButton` | `ariaPressed` | `string` | Aria-pressed |
| `MeasureDifferenceButton` | `ariaSelected` | `boolean` | Aria-selected |
| `MeasureDifferenceButton` | `className` | `string` | Class Name |
| `MeasureDifferenceButton` | `dir` | `string` | Dir |
| `MeasureDifferenceButton` | `disabled` | `boolean` | Disabled |
| `MeasureDifferenceButton` | `enter` | `string` | Enter |
| `MeasureDifferenceButton` | `enterDelay` | `number` | Enter Delay |
| `MeasureDifferenceButton` | `href` | `string` | Href |
| `MeasureDifferenceButton` | `htmlType` | `string` | HTML Type |
| `MeasureDifferenceButton` | `icon` | `icon` | Icon |
| `MeasureDifferenceButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `MeasureDifferenceButton` | `iconRight` | `icon` | Icon Right |
| `MeasureDifferenceButton` | `isLoading` | `boolean` | Is Loading |
| `MeasureDifferenceButton` | `label` | `string` | Label |
| `MeasureDifferenceButton` | `lang` | `string` | Lang |
| `MeasureDifferenceButton` | `role` | `string` | Role |
| `MeasureDifferenceButton` | `size` | `string` | Size |
| `MeasureDifferenceButton` | `skeleton` | `string` | Skeleton |
| `MeasureDifferenceButton` | `tabIndex` | `number` | Tab Index |
| `MeasureDifferenceButton` | `variant` | `string` | Variant |
| `FormGuessButton` | `action` | `event` | Action |
| `FormGuessButton` | `actionPayload` | `FormGuessPayload` | Action Payload |
| `FormGuessButton` | `ariaBusy` | `boolean` | Aria-busy |
| `FormGuessButton` | `ariaCurrent` | `string` | Aria-current |
| `FormGuessButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `FormGuessButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `FormGuessButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `FormGuessButton` | `ariaLabel` | `string` | Aria-label |
| `FormGuessButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `FormGuessButton` | `ariaLive` | `string` | Aria-live |
| `FormGuessButton` | `ariaPressed` | `string` | Aria-pressed |
| `FormGuessButton` | `ariaSelected` | `boolean` | Aria-selected |
| `FormGuessButton` | `className` | `string` | Class Name |
| `FormGuessButton` | `dir` | `string` | Dir |
| `FormGuessButton` | `disabled` | `boolean` | Disabled |
| `FormGuessButton` | `enter` | `string` | Enter |
| `FormGuessButton` | `enterDelay` | `number` | Enter Delay |
| `FormGuessButton` | `href` | `string` | Href |
| `FormGuessButton` | `htmlType` | `string` | HTML Type |
| `FormGuessButton` | `icon` | `icon` | Icon |
| `FormGuessButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `FormGuessButton` | `iconRight` | `icon` | Icon Right |
| `FormGuessButton` | `isLoading` | `boolean` | Is Loading |
| `FormGuessButton` | `label` | `string` | Label |
| `FormGuessButton` | `lang` | `string` | Lang |
| `FormGuessButton` | `role` | `string` | Role |
| `FormGuessButton` | `size` | `string` | Size |
| `FormGuessButton` | `skeleton` | `string` | Skeleton |
| `FormGuessButton` | `tabIndex` | `number` | Tab Index |
| `FormGuessButton` | `variant` | `string` | Variant |
| `ExtrapolateButton` | `action` | `event` | Action |
| `ExtrapolateButton` | `actionPayload` | `ExtrapolatePayload` | Action Payload |
| `ExtrapolateButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ExtrapolateButton` | `ariaCurrent` | `string` | Aria-current |
| `ExtrapolateButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ExtrapolateButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ExtrapolateButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ExtrapolateButton` | `ariaLabel` | `string` | Aria-label |
| `ExtrapolateButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ExtrapolateButton` | `ariaLive` | `string` | Aria-live |
| `ExtrapolateButton` | `ariaPressed` | `string` | Aria-pressed |
| `ExtrapolateButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ExtrapolateButton` | `className` | `string` | Class Name |
| `ExtrapolateButton` | `dir` | `string` | Dir |
| `ExtrapolateButton` | `disabled` | `boolean` | Disabled |
| `ExtrapolateButton` | `enter` | `string` | Enter |
| `ExtrapolateButton` | `enterDelay` | `number` | Enter Delay |
| `ExtrapolateButton` | `href` | `string` | Href |
| `ExtrapolateButton` | `htmlType` | `string` | HTML Type |
| `ExtrapolateButton` | `icon` | `icon` | Icon |
| `ExtrapolateButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ExtrapolateButton` | `iconRight` | `icon` | Icon Right |
| `ExtrapolateButton` | `isLoading` | `boolean` | Is Loading |
| `ExtrapolateButton` | `label` | `string` | Label |
| `ExtrapolateButton` | `lang` | `string` | Lang |
| `ExtrapolateButton` | `role` | `string` | Role |
| `ExtrapolateButton` | `size` | `string` | Size |
| `ExtrapolateButton` | `skeleton` | `string` | Skeleton |
| `ExtrapolateButton` | `tabIndex` | `number` | Tab Index |
| `ExtrapolateButton` | `variant` | `string` | Variant |
| `StripToEssentialsButton` | `action` | `event` | Action |
| `StripToEssentialsButton` | `actionPayload` | `StripToEssentialsPayload` | Action Payload |
| `StripToEssentialsButton` | `ariaBusy` | `boolean` | Aria-busy |
| `StripToEssentialsButton` | `ariaCurrent` | `string` | Aria-current |
| `StripToEssentialsButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `StripToEssentialsButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `StripToEssentialsButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `StripToEssentialsButton` | `ariaLabel` | `string` | Aria-label |
| `StripToEssentialsButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `StripToEssentialsButton` | `ariaLive` | `string` | Aria-live |
| `StripToEssentialsButton` | `ariaPressed` | `string` | Aria-pressed |
| `StripToEssentialsButton` | `ariaSelected` | `boolean` | Aria-selected |
| `StripToEssentialsButton` | `className` | `string` | Class Name |
| `StripToEssentialsButton` | `dir` | `string` | Dir |
| `StripToEssentialsButton` | `disabled` | `boolean` | Disabled |
| `StripToEssentialsButton` | `enter` | `string` | Enter |
| `StripToEssentialsButton` | `enterDelay` | `number` | Enter Delay |
| `StripToEssentialsButton` | `href` | `string` | Href |
| `StripToEssentialsButton` | `htmlType` | `string` | HTML Type |
| `StripToEssentialsButton` | `icon` | `icon` | Icon |
| `StripToEssentialsButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `StripToEssentialsButton` | `iconRight` | `icon` | Icon Right |
| `StripToEssentialsButton` | `isLoading` | `boolean` | Is Loading |
| `StripToEssentialsButton` | `label` | `string` | Label |
| `StripToEssentialsButton` | `lang` | `string` | Lang |
| `StripToEssentialsButton` | `role` | `string` | Role |
| `StripToEssentialsButton` | `size` | `string` | Size |
| `StripToEssentialsButton` | `skeleton` | `string` | Skeleton |
| `StripToEssentialsButton` | `tabIndex` | `number` | Tab Index |
| `StripToEssentialsButton` | `variant` | `string` | Variant |
| `FindCauseButton` | `action` | `event` | Action |
| `FindCauseButton` | `actionPayload` | `FindAndControlCausePayload` | Action Payload |
| `FindCauseButton` | `ariaBusy` | `boolean` | Aria-busy |
| `FindCauseButton` | `ariaCurrent` | `string` | Aria-current |
| `FindCauseButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `FindCauseButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `FindCauseButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `FindCauseButton` | `ariaLabel` | `string` | Aria-label |
| `FindCauseButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `FindCauseButton` | `ariaLive` | `string` | Aria-live |
| `FindCauseButton` | `ariaPressed` | `string` | Aria-pressed |
| `FindCauseButton` | `ariaSelected` | `boolean` | Aria-selected |
| `FindCauseButton` | `className` | `string` | Class Name |
| `FindCauseButton` | `dir` | `string` | Dir |
| `FindCauseButton` | `disabled` | `boolean` | Disabled |
| `FindCauseButton` | `enter` | `string` | Enter |
| `FindCauseButton` | `enterDelay` | `number` | Enter Delay |
| `FindCauseButton` | `href` | `string` | Href |
| `FindCauseButton` | `htmlType` | `string` | HTML Type |
| `FindCauseButton` | `icon` | `icon` | Icon |
| `FindCauseButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `FindCauseButton` | `iconRight` | `icon` | Icon Right |
| `FindCauseButton` | `isLoading` | `boolean` | Is Loading |
| `FindCauseButton` | `label` | `string` | Label |
| `FindCauseButton` | `lang` | `string` | Lang |
| `FindCauseButton` | `role` | `string` | Role |
| `FindCauseButton` | `size` | `string` | Size |
| `FindCauseButton` | `skeleton` | `string` | Skeleton |
| `FindCauseButton` | `tabIndex` | `number` | Tab Index |
| `FindCauseButton` | `variant` | `string` | Variant |
| `CombineButton` | `action` | `event` | Action |
| `CombineButton` | `actionPayload` | `CombineWithTrustedPayload` | Action Payload |
| `CombineButton` | `ariaBusy` | `boolean` | Aria-busy |
| `CombineButton` | `ariaCurrent` | `string` | Aria-current |
| `CombineButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `CombineButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CombineButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `CombineButton` | `ariaLabel` | `string` | Aria-label |
| `CombineButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CombineButton` | `ariaLive` | `string` | Aria-live |
| `CombineButton` | `ariaPressed` | `string` | Aria-pressed |
| `CombineButton` | `ariaSelected` | `boolean` | Aria-selected |
| `CombineButton` | `className` | `string` | Class Name |
| `CombineButton` | `dir` | `string` | Dir |
| `CombineButton` | `disabled` | `boolean` | Disabled |
| `CombineButton` | `enter` | `string` | Enter |
| `CombineButton` | `enterDelay` | `number` | Enter Delay |
| `CombineButton` | `href` | `string` | Href |
| `CombineButton` | `htmlType` | `string` | HTML Type |
| `CombineButton` | `icon` | `icon` | Icon |
| `CombineButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `CombineButton` | `iconRight` | `icon` | Icon Right |
| `CombineButton` | `isLoading` | `boolean` | Is Loading |
| `CombineButton` | `label` | `string` | Label |
| `CombineButton` | `lang` | `string` | Lang |
| `CombineButton` | `role` | `string` | Role |
| `CombineButton` | `size` | `string` | Size |
| `CombineButton` | `skeleton` | `string` | Skeleton |
| `CombineButton` | `tabIndex` | `number` | Tab Index |
| `CombineButton` | `variant` | `string` | Variant |
| `ChooseNextTargetButton` | `action` | `event` | Action |
| `ChooseNextTargetButton` | `actionPayload` | `ChooseNextTargetPayload` | Action Payload |
| `ChooseNextTargetButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ChooseNextTargetButton` | `ariaCurrent` | `string` | Aria-current |
| `ChooseNextTargetButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ChooseNextTargetButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ChooseNextTargetButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ChooseNextTargetButton` | `ariaLabel` | `string` | Aria-label |
| `ChooseNextTargetButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ChooseNextTargetButton` | `ariaLive` | `string` | Aria-live |
| `ChooseNextTargetButton` | `ariaPressed` | `string` | Aria-pressed |
| `ChooseNextTargetButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ChooseNextTargetButton` | `className` | `string` | Class Name |
| `ChooseNextTargetButton` | `dir` | `string` | Dir |
| `ChooseNextTargetButton` | `disabled` | `boolean` | Disabled |
| `ChooseNextTargetButton` | `enter` | `string` | Enter |
| `ChooseNextTargetButton` | `enterDelay` | `number` | Enter Delay |
| `ChooseNextTargetButton` | `href` | `string` | Href |
| `ChooseNextTargetButton` | `htmlType` | `string` | HTML Type |
| `ChooseNextTargetButton` | `icon` | `icon` | Icon |
| `ChooseNextTargetButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ChooseNextTargetButton` | `iconRight` | `icon` | Icon Right |
| `ChooseNextTargetButton` | `isLoading` | `boolean` | Is Loading |
| `ChooseNextTargetButton` | `label` | `string` | Label |
| `ChooseNextTargetButton` | `lang` | `string` | Lang |
| `ChooseNextTargetButton` | `role` | `string` | Role |
| `ChooseNextTargetButton` | `size` | `string` | Size |
| `ChooseNextTargetButton` | `skeleton` | `string` | Skeleton |
| `ChooseNextTargetButton` | `tabIndex` | `number` | Tab Index |
| `ChooseNextTargetButton` | `variant` | `string` | Variant |
| `KnowledgeLoop` | `manualFalsification` | `boolean` | Falsification is judged by a person |
| `KnowledgeLoop` | `manualVerification` | `boolean` | Verification is judged by a person |
| `KnowledgeLoop` | `maxRows` | `number` | Most rows per load |
| `KnowledgeLoop` | `reliabilityThreshold` | `number` | Reliability threshold |
| `KnowledgeLoop` | `requireIndependentVerification` | `boolean` | Require independent verification |

### `std-lifecycle`

age-based lifecycle for a target entity, as two traits. LifecycleScheduler: a periodic tick scans the target for records in `fromStatus` whose `dateField` is older than `ageDays` and moves each one to `toStatus`, via a self-driving scan loop (process the head of a filtered fetch, persist the status, re-fetch until the set drains); its target needs a `status` field. LifecycleRetention: the same scan removes each aged record instead (retention); a record with no `dateField` value is never aged, `ageDays` 0 turns it off, and its target needs no status field. LifecycleStatusRetention: retention narrowed to aged records whose `statusField` holds `fromStatus`. Compose the one that matches the target onto any orbital and bind `targetEntity` + the knobs.

```clojure
uses Lifecycle from "std/behaviors/std-lifecycle"
```

Entity: `LifecycleRunLog` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LifecycleScheduler` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleTransitioned`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |
| `LifecycleRetention` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleDeleted`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |
| `LifecycleStatusRetention` | `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` | `LifecycleDeleted`, `ScanRecordsLoaded`, `ScanFailed`, `LifecycleStepped` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LifecycleScheduler` | `ageDays` | `number` | How old (in days) before a record is transitioned? |
| `LifecycleScheduler` | `dateField` | `string` | Which date field measures the record's age? |
| `LifecycleScheduler` | `dryRun` | `boolean` | Run in dry-run mode (no changes written)? |
| `LifecycleScheduler` | `enabled` | `boolean` | Auto-archive old records |
| `LifecycleScheduler` | `fromStatus` | `string` | Which status triggers the age-out? |
| `LifecycleScheduler` | `targetEntity` | `entity` | Target entity |
| `LifecycleScheduler` | `toStatus` | `string` | What status should old records move to? |
| `LifecycleRetention` | `ageDays` | `number` | How old (in days) before a record is deleted? |
| `LifecycleRetention` | `dateEncoding` | `string` | How is the date field stored? |
| `LifecycleRetention` | `dateField` | `string` | Which date field measures the record's age? |
| `LifecycleRetention` | `dryRun` | `boolean` | Run in dry-run mode (nothing deleted)? |
| `LifecycleRetention` | `enabled` | `boolean` | Delete old records |
| `LifecycleRetention` | `epoch` | `instant` | Epoch |
| `LifecycleRetention` | `targetEntity` | `entity` | Target entity |
| `LifecycleStatusRetention` | `ageDays` | `number` | How old (in days) before a record is deleted? |
| `LifecycleStatusRetention` | `dateField` | `string` | Which date field measures the record's age? |
| `LifecycleStatusRetention` | `dryRun` | `boolean` | Run in dry-run mode (nothing deleted)? |
| `LifecycleStatusRetention` | `enabled` | `boolean` | Delete old records in a status |
| `LifecycleStatusRetention` | `fromStatus` | `string` | Delete aged records in which status? |
| `LifecycleStatusRetention` | `statusField` | `string` | Which field holds the status the sweep matches? |
| `LifecycleStatusRetention` | `targetEntity` | `entity` | Target entity |

### `std-mod-queue`

moderation queue for content review, split into a model and a web view. Owns a ModQueueItem entity (one row per flagged target). ModQueueItemModel loads pending items, auto-escalates, persists the reviewer verdict back to the row and announces every change as MOD_QUEUE_SCENE { scene }; ModQueueItemReview draws that scene as the data-grid with Approve / Reject / Escalate actions and hands the presses back to the model.

```clojure
uses ModQueue from "std/behaviors/std-mod-queue"
```

Entity: `ModQueueItem` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LoadingSpinner` | none | none |
| `ErrorSpinner` | none | none |
| `LoadingText` | none | none |
| `ShieldAlertIcon` | none | none |
| `ModQueueTitle` | none | none |
| `CloseButton` | none | `CLOSE` |
| `ModQueueDivider` | none | none |
| `ErrorAlert` | none | none |
| `ModQueueItemModel` | `ModQueueItemLoaded`, `ModQueueItemLoadFailed`, `OPEN`, `ModQueueEscalationScanned`, `ModQueueItemReviewed`, `ModQueueItemReviewFailed`, `CLOSE`, `APPROVE`, `REJECT`, `ESCALATE`, `REFETCH_PAGE` | `ModQueueItemLoaded`, `ModQueueEscalationScanned`, `ModQueueItemLoadFailed`, `ModQueueItemReviewed`, `ModQueueItemReviewFailed`, `MOD_QUEUE_SCENE` |
| `ModQueueItemReview` | `CLOSE`, `MOD_QUEUE_SCENE` | `MOD_QUEUE_ITEM_OPENED`, `APPROVE`, `REJECT`, `ESCALATE`, `CLOSE`, `REFETCH_PAGE` |
| `ModQueueItemRasm` | `MOD_QUEUE_SCENE`, `QUEUE_PREV`, `QUEUE_NEXT`, `QUEUE_ROW_ACTION` | `MOD_QUEUE_OPEN_REQUESTED`, `RASM_LIST_ROWS`, `RASM_STATE_SET`, `RASM_PRESS_SET`, `RASM_TEXT_SET`, `REFETCH_PAGE`, `APPROVE`, `REJECT`, `ESCALATE` |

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
| `ShieldAlertIcon` | `animation` | `string` | Animation |
| `ShieldAlertIcon` | `ariaBusy` | `boolean` | Aria-busy |
| `ShieldAlertIcon` | `ariaCurrent` | `string` | Aria-current |
| `ShieldAlertIcon` | `ariaDescribedby` | `string` | Aria-describedby |
| `ShieldAlertIcon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ShieldAlertIcon` | `ariaHidden` | `boolean` | Aria-hidden |
| `ShieldAlertIcon` | `ariaLabel` | `string` | Aria-label |
| `ShieldAlertIcon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ShieldAlertIcon` | `ariaLive` | `string` | Aria-live |
| `ShieldAlertIcon` | `ariaPressed` | `string` | Aria-pressed |
| `ShieldAlertIcon` | `ariaSelected` | `boolean` | Aria-selected |
| `ShieldAlertIcon` | `className` | `string` | Class Name |
| `ShieldAlertIcon` | `color` | `string` | Color |
| `ShieldAlertIcon` | `dir` | `string` | Dir |
| `ShieldAlertIcon` | `enter` | `string` | Enter |
| `ShieldAlertIcon` | `enterDelay` | `number` | Enter Delay |
| `ShieldAlertIcon` | `icon` | `icon` | Icon |
| `ShieldAlertIcon` | `lang` | `string` | Lang |
| `ShieldAlertIcon` | `name` | `string` | Name |
| `ShieldAlertIcon` | `role` | `string` | Role |
| `ShieldAlertIcon` | `size` | `string` | Size |
| `ShieldAlertIcon` | `skeleton` | `string` | Skeleton |
| `ShieldAlertIcon` | `strokeWidth` | `number` | Stroke Width |
| `ShieldAlertIcon` | `style` | `Map<string,string>` | Style |
| `ShieldAlertIcon` | `tabIndex` | `number` | Tab Index |
| `ModQueueTitle` | `align` | `string` | Align |
| `ModQueueTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `ModQueueTitle` | `ariaCurrent` | `string` | Aria-current |
| `ModQueueTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `ModQueueTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ModQueueTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `ModQueueTitle` | `ariaLabel` | `string` | Aria-label |
| `ModQueueTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ModQueueTitle` | `ariaLive` | `string` | Aria-live |
| `ModQueueTitle` | `ariaPressed` | `string` | Aria-pressed |
| `ModQueueTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `ModQueueTitle` | `asProp` | `string` | As |
| `ModQueueTitle` | `children` | `node` | Children |
| `ModQueueTitle` | `className` | `string` | Class Name |
| `ModQueueTitle` | `color` | `string` | Color |
| `ModQueueTitle` | `content` | `node` | Content |
| `ModQueueTitle` | `dir` | `string` | Dir |
| `ModQueueTitle` | `enter` | `string` | Enter |
| `ModQueueTitle` | `enterDelay` | `number` | Enter Delay |
| `ModQueueTitle` | `format` | `string` | Format |
| `ModQueueTitle` | `lang` | `string` | Lang |
| `ModQueueTitle` | `level` | `number` | Level |
| `ModQueueTitle` | `overflow` | `string` | Overflow |
| `ModQueueTitle` | `role` | `string` | Role |
| `ModQueueTitle` | `size` | `string` | Size |
| `ModQueueTitle` | `skeleton` | `string` | Skeleton |
| `ModQueueTitle` | `style` | `Map<string,string>` | Style |
| `ModQueueTitle` | `tabIndex` | `number` | Tab Index |
| `ModQueueTitle` | `truncate` | `boolean` | Truncate |
| `ModQueueTitle` | `variant` | `string` | Variant |
| `ModQueueTitle` | `weight` | `string` | Weight |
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
| `ModQueueDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `ModQueueDivider` | `ariaCurrent` | `string` | Aria-current |
| `ModQueueDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `ModQueueDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ModQueueDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `ModQueueDivider` | `ariaLabel` | `string` | Aria-label |
| `ModQueueDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ModQueueDivider` | `ariaLive` | `string` | Aria-live |
| `ModQueueDivider` | `ariaPressed` | `string` | Aria-pressed |
| `ModQueueDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `ModQueueDivider` | `className` | `string` | Class Name |
| `ModQueueDivider` | `dir` | `string` | Dir |
| `ModQueueDivider` | `enter` | `string` | Enter |
| `ModQueueDivider` | `enterDelay` | `number` | Enter Delay |
| `ModQueueDivider` | `label` | `string` | Label |
| `ModQueueDivider` | `lang` | `string` | Lang |
| `ModQueueDivider` | `orientation` | `string` | Orientation |
| `ModQueueDivider` | `role` | `string` | Role |
| `ModQueueDivider` | `skeleton` | `string` | Skeleton |
| `ModQueueDivider` | `tabIndex` | `number` | Tab Index |
| `ModQueueDivider` | `variant` | `string` | Variant |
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
| `ModQueueItemModel` | `autoEscalateThreshold` | `number` | Auto-escalate at |
| `ModQueueItemModel` | `batchSize` | `number` | Items read per escalation pass |
| `ModQueueItemModel` | `enabled` | `boolean` | Enable moderation queue |
| `ModQueueItemModel` | `pageSize` | `number` | How many items to fetch per page? |
| `ModQueueItemReview` | `itemActions` | `[ItemAction]` | Row actions |
| `ModQueueItemReview` | `pageSize` | `number` | How many items to fetch per page? |
| `ModQueueItemReview` | `reviewSlot` | `slot` | Review slot |
| `ModQueueItemReview` | `rowOpenEvent` | `event` | On row click |
| `ModQueueItemReview` | `tableLook` | `string` | Table look |
| `ModQueueItemReview` | `title` | `string` | Section title |
| `ModQueueItemReview` | `viewerRole` | `string` | Viewer's role |
| `ModQueueItemRasm` | `emptyKey` | `MessageKey` | Empty title key |
| `ModQueueItemRasm` | `failedKey` | `MessageKey` | Load failed key |
| `ModQueueItemRasm` | `itemActions` | `[ModQueueRasmAction]` | Row actions |
| `ModQueueItemRasm` | `listId` | `string` | List id |
| `ModQueueItemRasm` | `nextId` | `string` | Next id |
| `ModQueueItemRasm` | `pageSize` | `number` | Page size |
| `ModQueueItemRasm` | `pagerId` | `string` | Page counter id |
| `ModQueueItemRasm` | `prevId` | `string` | Previous id |
| `ModQueueItemRasm` | `stateId` | `string` | State id |
| `ModQueueItemRasm` | `viewerRole` | `string` | Viewer's role |

### `std-queue`

a durable job queue over a persisted job entity named by the jobEntity knob (the app's storage backend is the queue; the job's payload fields are the app's own, typed by that entity). Input events: ENQUEUE, DEQUEUE, JOB_STATUS, COMPLETE, FAIL, RENEW, CANCEL, QUEUE_SIZE; each answers with a typed result event or QUEUE_FAILED. Jobs dequeue by highest priority, then oldest enqueuedAt, once availableAt (enqueuedAt plus delay) has passed. Every claim is a conditional write: a create of QueueClaim row '<jobId>:<n>' (n = attempts + 1) fails duplicate-id on a taken id on every store, so exactly one consumer wins attempt n. A dequeued job is leased for leaseMs; after that DEQUEUE may take it over as attempt n + 1. The maxAttempts knob (0 = unlimited) bounds takeovers: when a DEQUEUE would take over an expired lease and the job already has attempts >= maxAttempts, it settles the job failed with error 'max_attempts' through the same claim-slot write as FAIL (so it races a late settle for one winner), emits JOB_GAVE_UP { jobId, attempts, job } and continues with the next eligible job or QUEUE_EMPTY. RENEW { jobId, attempt, leaseMs? } extends the lease of the caller's attempt to now + leaseMs (default the leaseMs knob) and answers LEASE_RENEWED { jobId, attempt, leaseExpiresAt }; it applies only while the job is processing, its attempts equal attempt and the lease has not yet expired, otherwise it answers LEASE_LOST with op 'renew'. COMPLETE and FAIL take the same next slot, so they race a takeover for one winner, and a settle that loses answers LEASE_LOST. A claim whose job update never landed (crash between the two writes) is recovered by the next DEQUEUE: it reads the claim row that holds the slot and, when that worker lease has expired, takes the next slot, or finishes the settle the claim row recorded (a give-up claim row, kind gave-up, is finished as the max_attempts failure and emits JOB_GAVE_UP)). Each operation kind (enqueue and cancel, dequeue, complete and fail, renew, inspect) keeps its own runtime cursor entity, so one operation of each kind may be in flight at once without disturbing another kind; two overlapping operations of the SAME kind still share that kind's cursor.

```clojure
uses Queue from "std/behaviors/std-queue"
```

Entity: `QueueProducerCursor` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `QueueProducer` | `ENQUEUE`, `EnqCreated`, `EnqAheadLoaded`, `EnqFailed`, `CANCEL`, `CancelJobLoaded`, `CancelClaimed`, `CancelDeleted`, `CancelFailed` | `JOB_ENQUEUED`, `JOB_CANCELLED`, `QUEUE_FAILED`, `EnqCreated`, `EnqAheadLoaded`, `EnqFailed`, `CancelJobLoaded`, `CancelClaimed`, `CancelDeleted`, `CancelFailed` |
| `QueueConsumer` | `DEQUEUE`, `DeqTopLoaded`, `DeqCandLoaded`, `DeqGaveUpClaimed`, `DeqGaveUp`, `DeqClaimed`, `DeqMarked`, `DeqFailed`, `DeqSlotLoaded`, `DeqHealed` | `JOB_DEQUEUED`, `JOB_GAVE_UP`, `QUEUE_EMPTY`, `QUEUE_FAILED`, `DeqTopLoaded`, `DeqCandLoaded`, `DeqClaimed`, `DeqMarked`, `DeqSlotLoaded`, `DeqHealed`, `DeqGaveUpClaimed`, `DeqGaveUp`, `DeqFailed` |
| `QueueFinisher` | `COMPLETE`, `FAIL`, `FinJobLoaded`, `FinWon`, `FinMarked`, `FinFailed` | `JOB_COMPLETED`, `JOB_FAILED`, `LEASE_LOST`, `QUEUE_FAILED`, `FinJobLoaded`, `FinWon`, `FinMarked`, `FinFailed` |
| `QueueRenewer` | `RENEW`, `RenewJobLoaded`, `RenewMarked`, `RenewFailed` | `LEASE_RENEWED`, `LEASE_LOST`, `QUEUE_FAILED`, `RenewJobLoaded`, `RenewMarked`, `RenewFailed` |
| `QueueLeaseKeeper` | `KEEP`, `RELEASE`, `KEEP_DUE` | `LEASE_RENEW_DUE`, `KEEP_DUE` |
| `QueueInspector` | `JOB_STATUS`, `QUEUE_SIZE`, `SizePendingLoaded`, `StatJobLoaded`, `SizeLoaded`, `InspectFailed` | `JOB_STATUS_REPORTED`, `JOB_NOT_FOUND`, `QUEUE_SIZED`, `QUEUE_FAILED`, `StatJobLoaded`, `SizePendingLoaded`, `SizeLoaded`, `InspectFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `QueueProducer` | `jobEntity` | `entity` | Job entity |
| `QueueConsumer` | `jobEntity` | `entity` | Job entity |
| `QueueConsumer` | `leaseMs` | `number` | Lease length (ms) |
| `QueueConsumer` | `maxAttempts` | `number` | Maximum attempts |
| `QueueFinisher` | `jobEntity` | `entity` | Job entity |
| `QueueRenewer` | `jobEntity` | `entity` | Job entity |
| `QueueRenewer` | `leaseMs` | `number` | Lease length (ms) |
| `QueueLeaseKeeper` | `leaseMs` | `number` | Lease length (ms) |
| `QueueInspector` | `jobEntity` | `entity` | Job entity |

### `std-race`

first outcome wins. START names the keys of the asks the caller has started; the first ITEM_SUCCEEDED ends the race with WON and every other key is cancelled. With ignoreFailures on, a failure only drops its key and the race fails with ALL_FAILED when none is left; with it off, the first failure ends the race as LOST. Replaces the retired async/race operator.

```clojure
uses Race from "std/behaviors/std-race"
```

Entity: `RaceRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Race` | `START`, `ITEM_SUCCEEDED`, `ITEM_FAILED`, `CANCEL` | `WON`, `LOST`, `ALL_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Race` | `ignoreFailures` | `boolean` | Skip failures? |

### `std-reminder-scheduler`

scheduled rules over a target entity: deadline reminders by default, or threshold rules (`rule: threshold`: a field, optionally as a percentage of another, at least or at most a value, or a list that is not empty) so data that arrived without an event (seeded, imported) still fires the same alerts once. Deadline reminders: A periodic tick scans the target for records whose `dateField` deadline (an instant) is within `offsetHours` of now and that have not been reminded yet, and emits `ReminderDue` for each — every matching record, via a self-driving scan loop. `direction` picks which side of now the scan matches: 'future' (default) fires for deadlines up to `offsetHours` ahead; 'past' fires once a record's date is at least `offsetHours` behind now. `matches` restricts the scan to records whose named fields equal the given values. Marks each record's `markField` (default `remindedAt`; one field per rule) so it isn't reminded twice — and only when the record actually matched the scan, so records outside the window stay eligible for later passes. A failed scan or dedup write answers ReminderScanFailed { message }. Compose alongside std-notify-on-event to deliver the reminder.

```clojure
uses ReminderScheduler from "std/behaviors/std-reminder-scheduler"
```

Entity: `ReminderRunLog` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ReminderScheduler` | `ScanRecordsLoaded`, `ScanFailed`, `ReminderStepped` | `ReminderDue`, `ReminderScanFailed`, `ScanRecordsLoaded`, `ScanFailed`, `ReminderStepped` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ReminderScheduler` | `dateField` | `string` | Which date field is the deadline? |
| `ReminderScheduler` | `direction` | `string` | Scan which side of now? |
| `ReminderScheduler` | `divisorField` | `string` | Measured as a percentage of which field? |
| `ReminderScheduler` | `enabled` | `boolean` | Send deadline reminders |
| `ReminderScheduler` | `guardField` | `string` | Which field is measured? |
| `ReminderScheduler` | `guardOp` | `string` | How is it compared? |
| `ReminderScheduler` | `guardValue` | `number` | Against what value? |
| `ReminderScheduler` | `markField` | `string` | Which field marks a record as done? |
| `ReminderScheduler` | `matches` | `[ReminderMatch]` | Only records where |
| `ReminderScheduler` | `offsetHours` | `number` | How many hours before the deadline to remind? |
| `ReminderScheduler` | `rule` | `string` | What makes a record due? |
| `ReminderScheduler` | `severity` | `string` | How urgent are the reminders? |
| `ReminderScheduler` | `targetEntity` | `entity` | Target entity |
| `ReminderScheduler` | `template` | `string` | What should the reminder message say? |

### `std-restart-intensity`

the Erlang restart-intensity window, one row per supervised key, subject-agnostic. RESTART_ASKED { key } drops the key's log entries older than periodMs, then answers RESTART_ALLOWED { key, restarts } when fewer than maxRestarts remain in the window (restarts counts this one, which is logged at @now) and RESTART_REFUSED { key, restarts } when the window is full (nothing is logged). RESTART_COUNT { key } reads the key's window without logging: it drops the aged-out entries and answers RESTART_COUNTED { key, restarts } with what is left. RESTART_RESET { key } clears the key's log. The row is the key: a composer routes both inputs with per @payload.key (a listens edge `Source.RESTART_ASKED -> RESTART_ASKED per @payload.key`), so one atom counts many supervised things apart; a composer that adds no per clause counts every key together on the one row.

```clojure
uses RestartIntensity from "std/behaviors/std-restart-intensity"
```

Entity: `RestartWindow` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RestartIntensity` | `RESTART_ASKED`, `RESTART_COUNT`, `RESTART_RESET` | `RESTART_ALLOWED`, `RESTART_REFUSED`, `RESTART_COUNTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RestartIntensity` | `maxRestarts` | `number` | Maximum restarts |
| `RestartIntensity` | `periodMs` | `number` | Period (ms) |

### `std-retry`

retry one keyed ask with exponential backoff. START carries the CallKey the caller makes with the as cast and emits ATTEMPT (attempt 1); a FAILED outcome schedules the next ATTEMPT after baseDelayMs * multiplier^(attempt-1), capped at maxDelayMs, until maxAttempts is spent, then GAVE_UP. SUCCEEDED ends the run with COMPLETED. No jitter: the schedule is deterministic and replayable. Replaces the retired async/retry operator and the http retry option.

```clojure
uses Retry from "std/behaviors/std-retry"
```

Entity: `RetryRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Retry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Retry` | `baseDelayMs` | `number` | First backoff (ms) |
| `Retry` | `maxAttempts` | `number` | Maximum attempts |
| `Retry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `Retry` | `multiplier` | `number` | Backoff multiplier |
| `Retry` | `stepOwner` | `string` |  |

### `std-review-cycle`

revise-and-resubmit review workflow (document review, pull-request review, design review, editorial review, submission review, send back for changes, request changes, resubmit, review rounds, four-eyes approval). A record moves draft → in review → changes requested → in review → … → approved. One SUBMIT event serves both the first submission and every resubmission; the atom counts review rounds and marks resubmissions on the emitted ReviewRequested. Every move writes a ReviewEvent history row stamped with the states it left and entered. `requireSeparateApproval` enforces four-eyes review: an approval raised in the same action that submitted the record (an auto-responding rule or bot) is rejected. Headless — the host renders the badge and buttons and routes its actions to SUBMIT / REQUEST_CHANGES / APPROVE.

```clojure
uses ReviewCycle from "std/behaviors/std-review-cycle"
```

Entity: `ReviewItem` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ReviewCycle` | `ReviewSubmitted`, `ReviewLogged`, `ReviewLogFailed`, `ReviewChangesRequested`, `ReviewApproved` | `ReviewLogged`, `ReviewLogFailed`, `ReviewRequested`, `ReviewDecided` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ReviewCycle` | `enabled` | `boolean` | Run the review workflow? |
| `ReviewCycle` | `requireSeparateApproval` | `boolean` | Require approval to be a separate action? |

### `std-sequence`

run named steps strictly in order. START emits STEP for steps[0]; the caller does that step's work and answers STEP_DONE or STEP_FAILED naming it; STEP_DONE emits STEP for the next, the last one emits COMPLETED, and a failure stops the sequence with FAILED at that step. Replaces the retired async/sequence operator.

```clojure
uses Sequence from "std/behaviors/std-sequence"
```

Entity: `SequenceRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Sequence` | `START`, `STEP_DONE`, `STEP_FAILED`, `CANCEL` | `STEP`, `COMPLETED`, `FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Sequence` | `steps` | `[string]` | Steps |

### `std-share-link-review`

approval by shared link, for a reviewer with no account (a client signing off a design, a draft or a video). The link's token is a std-opaque-token (LinkMint mints it, LinkResolve finds its link): a signed-in person issues a link for one item with ISSUE_LINK { targetId, title, mediaUrl, mediaType, days }, which mints a token, stores only its SHA-256 as the link's id with the item and an expiry `days` from now, and answers LINK_ISSUED { targetId, url } once. Opening `/review-link/:token` (a public route) runs the guest trait on the server: LinkResolve reads exactly the link the token hashes to (the entity is `@read server`, so no visitor can list links), and the guest shows the item with its title, and lets the reviewer approve it or request changes with their name and a note; an expired, revoked or already-decided link says so and takes no decision. The decision is stored on the link and announced as LINK_DECIDED { targetId, decision, reviewerName, note, scopeId, version }, for the host app to act on (mark the asset approved, notify its owner). A link may point at a hub instead of one item (ISSUE_HUB_LINK { scopeId, title, days }): its public page lists the requests of that scope (ReviewRequest rows added with ADD_REQUEST: kind, title, description, due, status, and for an item its body text, image or video and publish time) as Waiting for you, Done and Coming up, each request opens its own item page under the same token (`/review-link/:token/:itemId`, same scope, no second sign-in), and the holder can invite a colleague by e-mail (COLLEAGUE_INVITED { email, url }), which mints a second token for the same scope. Every public handler resolves the token hash first and refuses anything outside the token scope. On an item page the reviewer leaves pins with the typed name (an image x, y; a video at a second) through the std-review-pins link-holder author (ReviewLinkPins), compares a version with the one before (which pins were resolved), reads the decision history of the item (ReviewDecision rows per version), and approves or requests changes with a note.

```clojure
uses ShareLinkReview from "std/behaviors/std-share-link-review"
```

Entity: `ReviewLinkDraft` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ReviewLinkIssuer` | `EXTEND_LINK`, `ISSUE_LINK`, `ISSUE_HUB_LINK`, `ADD_REQUEST`, `REQUEST_ADDED`, `REQUEST_NOT_ADDED`, `REVOKE_LINK`, `LINK_WRITE_FAILED`, `LINK_TOKEN_MINTED`, `LINK_TOKEN_REFUSED` | `LINK_ISSUED`, `REQUEST_ADDED`, `REQUEST_NOT_ADDED`, `LINK_REVOKED`, `LINK_EXTENDED`, `LINK_FAILED`, `LINK_TOKEN_MINT`, `LINK_WRITE_FAILED` |
| `ReviewLinkGuest` | `GUEST_LOCALE_BOUND`, `GUEST_LOCALE_REFUSED`, `LINK_FOUND`, `LINK_REFUSED`, `REQUESTS_READ`, `REQUESTS_UNREAD`, `HUB_PAINT`, `ROW_OPEN`, `DECISIONS_READ`, `DECISIONS_UNREAD`, `ROW_EXPAND`, `ROW_CLOSE`, `ROW_PAINT`, `INVITE_EMAIL_TYPED`, `INVITE_COLLEAGUE`, `OPEN_REQUEST`, `SHORTCUT_OPEN`, `COLLEAGUE_MINTED`, `COLLEAGUE_REFUSED`, `COLLEAGUE_DENIED`, `NAME_TYPED`, `NOTE_TYPED`, `PAINT`, `LINK_PINS`, `LINK_PIN_REFUSED`, `SUGGEST_TYPED`, `SUGGEST_SAVE`, `SuggestionSaved`, `SuggestionFailed`, `PIN_START`, `PIN_PLACE`, `PIN_BODY_TYPED`, `PIN_SAVE`, `PIN_CANCEL`, `VERSION_PICK`, `FILE_PICK`, `FILE_BACK`, `HISTORY_OPEN`, `HISTORY_PAINT`, `HISTORY_CLOSE`, `MOMENT_APPLY`, `COMPARE_TOGGLE`, `BACK_TO_HUB`, `APPROVE`, `APPROVE_CANCEL`, `APPROVE_CONFIRM`, `REQUEST_CHANGES`, `DecisionSaved`, `DecisionFailed` | `GUEST_LOCALE_BOUND`, `GUEST_LOCALE_REFUSED`, `SUGGESTION_MADE`, `SuggestionSaved`, `SuggestionFailed`, `LINK_DECIDED`, `COLLEAGUE_INVITED`, `LINK_TOKEN_RESOLVE`, `COLLEAGUE_ASK`, `LINK_PINS_ASK`, `LINK_PIN_ADD`, `PAINT`, `HUB_PAINT`, `ROW_PAINT`, `MOMENT_APPLY`, `HISTORY_PAINT`, `DecisionSaved`, `DecisionFailed` |
| `ColleagueGate` | `COLLEAGUE_ASK`, `MINT_SEEN`, `MINT_REFUSED_SEEN`, `HOLDER_FOUND`, `HOLDER_ABSENT` | `COLLEAGUE_LINK_MINTED`, `COLLEAGUE_LINK_REFUSED`, `COLLEAGUE_MINT_ASK`, `COLLEAGUE_DENIED`, `HOLDER_FOUND`, `HOLDER_ABSENT` |
| `ColleagueMint` | `MINT_TOKEN`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` | `TOKEN_MINTED`, `TOKEN_REFUSED`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` |
| `LinkMint` | `MINT_TOKEN`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` | `TOKEN_MINTED`, `TOKEN_REFUSED`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` |
| `LinkScope` | `SCOPE_ASK`, `SCOPE_RESOLVED`, `SCOPE_REFUSED` | `LINK_SCOPE_RESOLVE`, `LINK_SCOPE_FOUND`, `LINK_SCOPE_REFUSED` |
| `HubDesk` | `HUB_CHECK_FAILED`, `ENSURE_HUB_LINK`, `EXTEND_LINKS`, `REVOKE_LINKS`, `ANSWER_SUGGESTION`, `COMPLETE_REQUEST`, `HUB_CHECKED`, `LINKS_TO_EXTEND`, `LINKS_TO_REVOKE`, `SUGGESTIONS_FOUND`, `REQUESTS_FOUND` | `HUB_LINK_EXISTS`, `HUB_LINK_NEEDED`, `HUB_LINK_FAILED`, `REQUEST_COMPLETED`, `LINKS_EXTENDED`, `LINKS_REVOKED`, `SUGGESTION_ANSWERED`, `LINKS_TO_EXTEND`, `LINKS_TO_REVOKE`, `SUGGESTIONS_FOUND`, `HUB_CHECKED`, `REQUESTS_FOUND`, `HUB_CHECK_FAILED` |
| `LinkResolve` | `RESOLVE_TOKEN`, `TOKEN_WRITE_FAILED`, `TOKEN_ROW_ABSENT`, `TOKEN_ROW_FOUND`, `TOKEN_SPENT`, `TOKEN_NOT_SPENT`, `TOKEN_ROW_CLAIMED` | `TOKEN_RESOLVED`, `TOKEN_REFUSED`, `TOKEN_REVOKE_FAILED`, `TOKEN_WRITE_FAILED`, `TOKEN_ROW_FOUND`, `TOKEN_ROW_ABSENT`, `TOKEN_SPENT`, `TOKEN_ROW_CLAIMED`, `TOKEN_NOT_SPENT` |
| `ReviewStaffVersions` | `STAFF_VERSIONS_ASK`, `STAFF_VERSION_ADD`, `STAFF_VERSIONS_READ`, `STAFF_VERSIONS_UNREAD`, `STAFF_VERSION_SWITCH` | `STAFF_VERSIONS`, `STAFF_VERSION_SHOWN`, `STAFF_VERSION_ADDED`, `STAFF_ADD_REQUEST`, `STAFF_VERSIONS_REFUSED`, `STAFF_VERSIONS_READ`, `STAFF_VERSIONS_UNREAD` |
| `LinkPins` | `LINK_PINS_ASK`, `LINK_PIN_ADD`, `LINK_PIN_WRITTEN`, `LINK_PINS_READ`, `LINK_PINS_UNREAD`, `LINK_PIN_NOT_WRITTEN` | `LINK_PINS`, `LINK_PIN_REFUSED`, `LINK_PINS_READ`, `LINK_PINS_UNREAD`, `LINK_PIN_WRITTEN`, `LINK_PIN_NOT_WRITTEN` |
| `ReviewLinkGuestInlineTypographyRender1` | none | none |
| `ReviewLinkGuestInlineTypographyRender2` | none | none |
| `ReviewLinkGuestInlineTypographyRender3` | none | none |
| `ReviewLinkGuestInlineTypographyRender4` | none | none |
| `ReviewLinkGuestInlineTypographyRender5` | none | none |
| `ReviewLinkGuestInlineTypographyRender6` | none | none |
| `ReviewLinkGuestInlineTypographyRender7` | none | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ReviewLinkIssuer` | `baseUrl` | `string` | Address of the app |
| `ReviewLinkIssuer` | `defaultDays` | `number` | Days a review link works |
| `ReviewLinkIssuer` | `hubDays` | `number` | Days a hub link works |
| `ReviewLinkGuest` | `approveConfirmLabel` | `string` | Approval confirm button |
| `ReviewLinkGuest` | `approveMessage` | `string` | Approval confirmation message |
| `ReviewLinkGuest` | `approveTitle` | `string` | Approval confirmation title |
| `ReviewLinkGuest` | `backLabel` | `string` | Label of the button back to the hub |
| `ReviewLinkGuest` | `baseUrl` | `string` | Address of the app |
| `ReviewLinkGuest` | `changesNoteRequired` | `boolean` | Is a note needed to ask for changes? |
| `ReviewLinkGuest` | `commentsHeading` | `string` | Heading over the holder's comments |
| `ReviewLinkGuest` | `confirmApprove` | `boolean` | Ask to confirm an approval? |
| `ReviewLinkGuest` | `duePrefix` | `string` | Word before the due date |
| `ReviewLinkGuest` | `guestLanguage` | `string` | Language of the guest pages |
| `ReviewLinkGuest` | `historyOpensIn` | `string` | Where a decision-history row opens |
| `ReviewLinkGuest` | `hubIntro` | `string` | Intro line of the hub |
| `ReviewLinkGuest` | `hubTitleSuffix` | `string` | Words after the hub's title |
| `ReviewLinkGuest` | `reportKind` | `string` | Kind of request that is a report |
| `ReviewLinkGuest` | `requestChangesLabel` | `string` | Label of the ask-for-changes button |
| `ReviewLinkGuest` | `requestLimit` | `number` | Requests read |
| `ReviewLinkGuest` | `reviewLabel` | `string` | Button of a request with no page of its own |
| `ReviewLinkGuest` | `rowsOpenIn` | `string` | Where a Done or Coming up row opens |
| `ReviewLinkGuest` | `shortcuts` | `boolean` | Shortcut links under a waiting request |
| `ReviewLinkGuest` | `suggestEdits` | `boolean` | Can the holder suggest an edit of a post's text? |
| `ReviewLinkGuest` | `thanksApproved` | `string` | Thank-you heading after an approval |
| `ReviewLinkGuest` | `thanksChanges` | `string` | Thank-you heading after asking for changes |
| `ReviewLinkGuest` | `toldApproved` | `string` | Line naming who was told of the approval |
| `ReviewLinkGuest` | `toldChanges` | `string` | Line naming who got the comments |
| `ReviewLinkGuest` | `versionButtons` | `boolean` | Version buttons on the review page |
| `ReviewLinkGuest` | `waitingCount` | `boolean` | Count in the Waiting group |
| `ColleagueGate` | `colleagueDays` | `number` | Days a colleague link works |
| `ColleagueMint` | `expiresAtField` | `string` | Expiry field |
| `ColleagueMint` | `tokenEntity` | `entity` | Token rows |
| `LinkMint` | `expiresAtField` | `string` | Expiry field |
| `LinkMint` | `tokenEntity` | `entity` | Token rows |
| `HubDesk` | `defaultDays` | `number` | Days a hub link works |
| `LinkResolve` | `expiresAtField` | `string` | Expiry field |
| `LinkResolve` | `singleUse` | `boolean` | Single use |
| `LinkResolve` | `tokenEntity` | `entity` | Token rows |
| `ReviewStaffVersions` | `noItemText` | `string` |  |
| `ReviewStaffVersions` | `noVersionText` | `string` |  |
| `ReviewStaffVersions` | `refusedText` | `string` |  |
| `ReviewStaffVersions` | `unreadText` | `string` |  |
| `ReviewStaffVersions` | `versionLimit` | `number` | Versions read |
| `LinkPins` | `pinLimit` | `number` | Pins read |
| `LinkPins` | `refusedText` | `string` |  |
| `LinkPins` | `unreadText` | `string` |  |
| `LinkPins` | `unwrittenText` | `string` |  |
| `ReviewLinkGuestInlineTypographyRender1` | `align` | `string` | Align |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaBusy` | `boolean` | Aria-busy |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaCurrent` | `string` | Aria-current |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaLabel` | `string` | Aria-label |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaLive` | `string` | Aria-live |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaPressed` | `string` | Aria-pressed |
| `ReviewLinkGuestInlineTypographyRender1` | `ariaSelected` | `boolean` | Aria-selected |
| `ReviewLinkGuestInlineTypographyRender1` | `asProp` | `string` | As |
| `ReviewLinkGuestInlineTypographyRender1` | `children` | `node` | Children |
| `ReviewLinkGuestInlineTypographyRender1` | `className` | `string` | Class Name |
| `ReviewLinkGuestInlineTypographyRender1` | `color` | `string` | Color |
| `ReviewLinkGuestInlineTypographyRender1` | `content` | `node` | Content |
| `ReviewLinkGuestInlineTypographyRender1` | `dir` | `string` | Dir |
| `ReviewLinkGuestInlineTypographyRender1` | `enter` | `string` | Enter |
| `ReviewLinkGuestInlineTypographyRender1` | `enterDelay` | `number` | Enter Delay |
| `ReviewLinkGuestInlineTypographyRender1` | `format` | `string` | Format |
| `ReviewLinkGuestInlineTypographyRender1` | `lang` | `string` | Lang |
| `ReviewLinkGuestInlineTypographyRender1` | `level` | `number` | Level |
| `ReviewLinkGuestInlineTypographyRender1` | `overflow` | `string` | Overflow |
| `ReviewLinkGuestInlineTypographyRender1` | `role` | `string` | Role |
| `ReviewLinkGuestInlineTypographyRender1` | `size` | `string` | Size |
| `ReviewLinkGuestInlineTypographyRender1` | `skeleton` | `string` | Skeleton |
| `ReviewLinkGuestInlineTypographyRender1` | `style` | `Map<string,string>` | Style |
| `ReviewLinkGuestInlineTypographyRender1` | `tabIndex` | `number` | Tab Index |
| `ReviewLinkGuestInlineTypographyRender1` | `truncate` | `boolean` | Truncate |
| `ReviewLinkGuestInlineTypographyRender1` | `variant` | `string` | Variant |
| `ReviewLinkGuestInlineTypographyRender1` | `weight` | `string` | Weight |
| `ReviewLinkGuestInlineTypographyRender2` | `align` | `string` | Align |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaBusy` | `boolean` | Aria-busy |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaCurrent` | `string` | Aria-current |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaLabel` | `string` | Aria-label |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaLive` | `string` | Aria-live |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaPressed` | `string` | Aria-pressed |
| `ReviewLinkGuestInlineTypographyRender2` | `ariaSelected` | `boolean` | Aria-selected |
| `ReviewLinkGuestInlineTypographyRender2` | `asProp` | `string` | As |
| `ReviewLinkGuestInlineTypographyRender2` | `children` | `node` | Children |
| `ReviewLinkGuestInlineTypographyRender2` | `className` | `string` | Class Name |
| `ReviewLinkGuestInlineTypographyRender2` | `color` | `string` | Color |
| `ReviewLinkGuestInlineTypographyRender2` | `content` | `node` | Content |
| `ReviewLinkGuestInlineTypographyRender2` | `dir` | `string` | Dir |
| `ReviewLinkGuestInlineTypographyRender2` | `enter` | `string` | Enter |
| `ReviewLinkGuestInlineTypographyRender2` | `enterDelay` | `number` | Enter Delay |
| `ReviewLinkGuestInlineTypographyRender2` | `format` | `string` | Format |
| `ReviewLinkGuestInlineTypographyRender2` | `lang` | `string` | Lang |
| `ReviewLinkGuestInlineTypographyRender2` | `level` | `number` | Level |
| `ReviewLinkGuestInlineTypographyRender2` | `overflow` | `string` | Overflow |
| `ReviewLinkGuestInlineTypographyRender2` | `role` | `string` | Role |
| `ReviewLinkGuestInlineTypographyRender2` | `size` | `string` | Size |
| `ReviewLinkGuestInlineTypographyRender2` | `skeleton` | `string` | Skeleton |
| `ReviewLinkGuestInlineTypographyRender2` | `style` | `Map<string,string>` | Style |
| `ReviewLinkGuestInlineTypographyRender2` | `tabIndex` | `number` | Tab Index |
| `ReviewLinkGuestInlineTypographyRender2` | `truncate` | `boolean` | Truncate |
| `ReviewLinkGuestInlineTypographyRender2` | `variant` | `string` | Variant |
| `ReviewLinkGuestInlineTypographyRender2` | `weight` | `string` | Weight |
| `ReviewLinkGuestInlineTypographyRender3` | `align` | `string` | Align |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaBusy` | `boolean` | Aria-busy |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaCurrent` | `string` | Aria-current |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaLabel` | `string` | Aria-label |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaLive` | `string` | Aria-live |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaPressed` | `string` | Aria-pressed |
| `ReviewLinkGuestInlineTypographyRender3` | `ariaSelected` | `boolean` | Aria-selected |
| `ReviewLinkGuestInlineTypographyRender3` | `asProp` | `string` | As |
| `ReviewLinkGuestInlineTypographyRender3` | `children` | `node` | Children |
| `ReviewLinkGuestInlineTypographyRender3` | `className` | `string` | Class Name |
| `ReviewLinkGuestInlineTypographyRender3` | `color` | `string` | Color |
| `ReviewLinkGuestInlineTypographyRender3` | `content` | `node` | Content |
| `ReviewLinkGuestInlineTypographyRender3` | `dir` | `string` | Dir |
| `ReviewLinkGuestInlineTypographyRender3` | `enter` | `string` | Enter |
| `ReviewLinkGuestInlineTypographyRender3` | `enterDelay` | `number` | Enter Delay |
| `ReviewLinkGuestInlineTypographyRender3` | `format` | `string` | Format |
| `ReviewLinkGuestInlineTypographyRender3` | `lang` | `string` | Lang |
| `ReviewLinkGuestInlineTypographyRender3` | `level` | `number` | Level |
| `ReviewLinkGuestInlineTypographyRender3` | `overflow` | `string` | Overflow |
| `ReviewLinkGuestInlineTypographyRender3` | `role` | `string` | Role |
| `ReviewLinkGuestInlineTypographyRender3` | `size` | `string` | Size |
| `ReviewLinkGuestInlineTypographyRender3` | `skeleton` | `string` | Skeleton |
| `ReviewLinkGuestInlineTypographyRender3` | `style` | `Map<string,string>` | Style |
| `ReviewLinkGuestInlineTypographyRender3` | `tabIndex` | `number` | Tab Index |
| `ReviewLinkGuestInlineTypographyRender3` | `truncate` | `boolean` | Truncate |
| `ReviewLinkGuestInlineTypographyRender3` | `variant` | `string` | Variant |
| `ReviewLinkGuestInlineTypographyRender3` | `weight` | `string` | Weight |
| `ReviewLinkGuestInlineTypographyRender4` | `align` | `string` | Align |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaBusy` | `boolean` | Aria-busy |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaCurrent` | `string` | Aria-current |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaLabel` | `string` | Aria-label |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaLive` | `string` | Aria-live |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaPressed` | `string` | Aria-pressed |
| `ReviewLinkGuestInlineTypographyRender4` | `ariaSelected` | `boolean` | Aria-selected |
| `ReviewLinkGuestInlineTypographyRender4` | `asProp` | `string` | As |
| `ReviewLinkGuestInlineTypographyRender4` | `children` | `node` | Children |
| `ReviewLinkGuestInlineTypographyRender4` | `className` | `string` | Class Name |
| `ReviewLinkGuestInlineTypographyRender4` | `color` | `string` | Color |
| `ReviewLinkGuestInlineTypographyRender4` | `content` | `node` | Content |
| `ReviewLinkGuestInlineTypographyRender4` | `dir` | `string` | Dir |
| `ReviewLinkGuestInlineTypographyRender4` | `enter` | `string` | Enter |
| `ReviewLinkGuestInlineTypographyRender4` | `enterDelay` | `number` | Enter Delay |
| `ReviewLinkGuestInlineTypographyRender4` | `format` | `string` | Format |
| `ReviewLinkGuestInlineTypographyRender4` | `lang` | `string` | Lang |
| `ReviewLinkGuestInlineTypographyRender4` | `level` | `number` | Level |
| `ReviewLinkGuestInlineTypographyRender4` | `overflow` | `string` | Overflow |
| `ReviewLinkGuestInlineTypographyRender4` | `role` | `string` | Role |
| `ReviewLinkGuestInlineTypographyRender4` | `size` | `string` | Size |
| `ReviewLinkGuestInlineTypographyRender4` | `skeleton` | `string` | Skeleton |
| `ReviewLinkGuestInlineTypographyRender4` | `style` | `Map<string,string>` | Style |
| `ReviewLinkGuestInlineTypographyRender4` | `tabIndex` | `number` | Tab Index |
| `ReviewLinkGuestInlineTypographyRender4` | `truncate` | `boolean` | Truncate |
| `ReviewLinkGuestInlineTypographyRender4` | `variant` | `string` | Variant |
| `ReviewLinkGuestInlineTypographyRender4` | `weight` | `string` | Weight |
| `ReviewLinkGuestInlineTypographyRender5` | `align` | `string` | Align |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaBusy` | `boolean` | Aria-busy |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaCurrent` | `string` | Aria-current |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaLabel` | `string` | Aria-label |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaLive` | `string` | Aria-live |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaPressed` | `string` | Aria-pressed |
| `ReviewLinkGuestInlineTypographyRender5` | `ariaSelected` | `boolean` | Aria-selected |
| `ReviewLinkGuestInlineTypographyRender5` | `asProp` | `string` | As |
| `ReviewLinkGuestInlineTypographyRender5` | `children` | `node` | Children |
| `ReviewLinkGuestInlineTypographyRender5` | `className` | `string` | Class Name |
| `ReviewLinkGuestInlineTypographyRender5` | `color` | `string` | Color |
| `ReviewLinkGuestInlineTypographyRender5` | `content` | `node` | Content |
| `ReviewLinkGuestInlineTypographyRender5` | `dir` | `string` | Dir |
| `ReviewLinkGuestInlineTypographyRender5` | `enter` | `string` | Enter |
| `ReviewLinkGuestInlineTypographyRender5` | `enterDelay` | `number` | Enter Delay |
| `ReviewLinkGuestInlineTypographyRender5` | `format` | `string` | Format |
| `ReviewLinkGuestInlineTypographyRender5` | `lang` | `string` | Lang |
| `ReviewLinkGuestInlineTypographyRender5` | `level` | `number` | Level |
| `ReviewLinkGuestInlineTypographyRender5` | `overflow` | `string` | Overflow |
| `ReviewLinkGuestInlineTypographyRender5` | `role` | `string` | Role |
| `ReviewLinkGuestInlineTypographyRender5` | `size` | `string` | Size |
| `ReviewLinkGuestInlineTypographyRender5` | `skeleton` | `string` | Skeleton |
| `ReviewLinkGuestInlineTypographyRender5` | `style` | `Map<string,string>` | Style |
| `ReviewLinkGuestInlineTypographyRender5` | `tabIndex` | `number` | Tab Index |
| `ReviewLinkGuestInlineTypographyRender5` | `truncate` | `boolean` | Truncate |
| `ReviewLinkGuestInlineTypographyRender5` | `variant` | `string` | Variant |
| `ReviewLinkGuestInlineTypographyRender5` | `weight` | `string` | Weight |
| `ReviewLinkGuestInlineTypographyRender6` | `align` | `string` | Align |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaBusy` | `boolean` | Aria-busy |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaCurrent` | `string` | Aria-current |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaLabel` | `string` | Aria-label |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaLive` | `string` | Aria-live |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaPressed` | `string` | Aria-pressed |
| `ReviewLinkGuestInlineTypographyRender6` | `ariaSelected` | `boolean` | Aria-selected |
| `ReviewLinkGuestInlineTypographyRender6` | `asProp` | `string` | As |
| `ReviewLinkGuestInlineTypographyRender6` | `children` | `node` | Children |
| `ReviewLinkGuestInlineTypographyRender6` | `className` | `string` | Class Name |
| `ReviewLinkGuestInlineTypographyRender6` | `color` | `string` | Color |
| `ReviewLinkGuestInlineTypographyRender6` | `content` | `node` | Content |
| `ReviewLinkGuestInlineTypographyRender6` | `dir` | `string` | Dir |
| `ReviewLinkGuestInlineTypographyRender6` | `enter` | `string` | Enter |
| `ReviewLinkGuestInlineTypographyRender6` | `enterDelay` | `number` | Enter Delay |
| `ReviewLinkGuestInlineTypographyRender6` | `format` | `string` | Format |
| `ReviewLinkGuestInlineTypographyRender6` | `lang` | `string` | Lang |
| `ReviewLinkGuestInlineTypographyRender6` | `level` | `number` | Level |
| `ReviewLinkGuestInlineTypographyRender6` | `overflow` | `string` | Overflow |
| `ReviewLinkGuestInlineTypographyRender6` | `role` | `string` | Role |
| `ReviewLinkGuestInlineTypographyRender6` | `size` | `string` | Size |
| `ReviewLinkGuestInlineTypographyRender6` | `skeleton` | `string` | Skeleton |
| `ReviewLinkGuestInlineTypographyRender6` | `style` | `Map<string,string>` | Style |
| `ReviewLinkGuestInlineTypographyRender6` | `tabIndex` | `number` | Tab Index |
| `ReviewLinkGuestInlineTypographyRender6` | `truncate` | `boolean` | Truncate |
| `ReviewLinkGuestInlineTypographyRender6` | `variant` | `string` | Variant |
| `ReviewLinkGuestInlineTypographyRender6` | `weight` | `string` | Weight |
| `ReviewLinkGuestInlineTypographyRender7` | `align` | `string` | Align |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaBusy` | `boolean` | Aria-busy |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaCurrent` | `string` | Aria-current |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaDescribedby` | `string` | Aria-describedby |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaHidden` | `boolean` | Aria-hidden |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaLabel` | `string` | Aria-label |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaLive` | `string` | Aria-live |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaPressed` | `string` | Aria-pressed |
| `ReviewLinkGuestInlineTypographyRender7` | `ariaSelected` | `boolean` | Aria-selected |
| `ReviewLinkGuestInlineTypographyRender7` | `asProp` | `string` | As |
| `ReviewLinkGuestInlineTypographyRender7` | `children` | `node` | Children |
| `ReviewLinkGuestInlineTypographyRender7` | `className` | `string` | Class Name |
| `ReviewLinkGuestInlineTypographyRender7` | `color` | `string` | Color |
| `ReviewLinkGuestInlineTypographyRender7` | `content` | `node` | Content |
| `ReviewLinkGuestInlineTypographyRender7` | `dir` | `string` | Dir |
| `ReviewLinkGuestInlineTypographyRender7` | `enter` | `string` | Enter |
| `ReviewLinkGuestInlineTypographyRender7` | `enterDelay` | `number` | Enter Delay |
| `ReviewLinkGuestInlineTypographyRender7` | `format` | `string` | Format |
| `ReviewLinkGuestInlineTypographyRender7` | `lang` | `string` | Lang |
| `ReviewLinkGuestInlineTypographyRender7` | `level` | `number` | Level |
| `ReviewLinkGuestInlineTypographyRender7` | `overflow` | `string` | Overflow |
| `ReviewLinkGuestInlineTypographyRender7` | `role` | `string` | Role |
| `ReviewLinkGuestInlineTypographyRender7` | `size` | `string` | Size |
| `ReviewLinkGuestInlineTypographyRender7` | `skeleton` | `string` | Skeleton |
| `ReviewLinkGuestInlineTypographyRender7` | `style` | `Map<string,string>` | Style |
| `ReviewLinkGuestInlineTypographyRender7` | `tabIndex` | `number` | Tab Index |
| `ReviewLinkGuestInlineTypographyRender7` | `truncate` | `boolean` | Truncate |
| `ReviewLinkGuestInlineTypographyRender7` | `variant` | `string` | Variant |
| `ReviewLinkGuestInlineTypographyRender7` | `weight` | `string` | Weight |

### `std-status-lifecycle`

Infra substrate: data-driven entity status lifecycle. The statuses and the allowed transitions are config data over a fixed single-state topology, so a host organism can expand or collapse its lifecycle without forking. Compose onto an entity, rename the ChangeStatusRequested listen to the host's status-change action, and supply `states` + `transitions`. A requested move is validated against the `transitions` table (illegal moves are rejected), then the new value is written to `statusField` on the target entity and StatusChanged is emitted. Surfaces nothing — the host renders the badge and buttons.

```clojure
uses StatusLifecycle from "std/behaviors/std-status-lifecycle"
```

Entity: `StatusRecord` (persistent)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StatusMachine` | `ChangeStatusRequested`, `StatusPersisted`, `StatusChangeFailed` | `StatusChanged`, `StatusPersisted`, `StatusChangeFailed` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StatusMachine` | `enabled` | `boolean` | Enforce status lifecycle rules? |
| `StatusMachine` | `states` | `[string]` | What are the possible statuses? |
| `StatusMachine` | `statusField` | `string` | Which field holds the status? |
| `StatusMachine` | `targetEntity` | `entity` | Target entity |
| `StatusMachine` | `transitions` | `[TransitionSpec]` | Which status moves are allowed? |

### `std-supervisor`

Erlang-style supervisor for OS child processes. START spawns every configured child (or the child specs it carries) in order (os/spawn) and watches each (os/wait). A child exit, or a DOWN event naming a child index, is judged by the child's restart policy (permanent always restarts, transient restarts on abnormal exit, temporary never). A restart stops siblings per strategy (os/kill: one-for-one none, one-for-all every other child, rest-for-one the children after it) and respawns them in order. RESTART { index } signals a running child with os/kill, waits for its exit and respawns it alone, never counted. Restarts are counted by the composed std-restart-intensity (SupervisorRestarts, one row, sliding periodMs window of @now stamps, the maxRestarts and periodMs knobs of the orbital); one more than maxRestarts stops the remaining children and emits SUPERVISOR_GAVE_UP. A row or guest process named in the monitors knob is supervised too: its `$PROC_DOWN` with reason crashed (the kernel's monitor event, heard through listens) is counted per row id by the same window and re-created with proc/submit create; past the window it emits SUPERVISOR_GAVE_UP with reason intensity and the row's id as child. The composer asks proc/submit monitor for each row it names in monitors; a process that ended (reason ended) is not restarted. A composer of the Supervisor trait also composes SupervisorRestarts (or std-restart-intensity itself) and routes RESTART_ASKED, RESTART_COUNT and RESTART_RESET to it per @payload.key and its answers back. Needs the exec grant for every configured command.

```clojure
uses Supervisor from "std/behaviors/std-supervisor"
```

Entity: `Supervisor` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SupervisorRestarts` | `RESTART_ASKED`, `RESTART_COUNT`, `RESTART_RESET` | `RESTART_ALLOWED`, `RESTART_REFUSED`, `RESTART_COUNTED` |
| `Supervisor` | `START`, `SPAWN_STEP`, `CHILD_SPAWNED`, `CHILD_SPAWN_FAILED`, `CHILD_EXITED`, `CHILD_WAIT_FAILED`, `CHILD_DOWN`, `RESTART`, `ROW_DOWN`, `ROW_RESTARTED`, `ROW_RESTART_FAILED`, `CHILD_KILL_FAILED`, `STOP`, `DECIDE`, `JUDGE`, `RESTART_ALLOWED`, `RESTART_REFUSED`, `RESTART_COUNTED`, `KILL_STEP` | `CHILD_SPAWNED`, `CHILD_SPAWN_FAILED`, `CHILD_EXITED`, `CHILD_WAIT_FAILED`, `CHILD_KILL_FAILED`, `CHILD_STARTED`, `SUPERVISOR_READY`, `CHILD_RETIRED`, `CHILD_RESTARTING`, `SUPERVISOR_GAVE_UP`, `SUPERVISOR_STOPPED`, `CHILD_KILL_ERROR`, `SPAWN_STEP`, `KILL_STEP`, `DECIDE`, `RESTART_ASKED`, `RESTART_COUNT`, `RESTART_RESET`, `JUDGE`, `ROW_RESTARTING` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SupervisorRestarts` | `maxRestarts` | `number` | Maximum restarts |
| `SupervisorRestarts` | `periodMs` | `number` | Period (ms) |
| `Supervisor` | `children` | `[SupervisedChild]` | Children |
| `Supervisor` | `command` | `string` | Command |
| `Supervisor` | `monitors` | `[string]` | Monitored rows |
| `Supervisor` | `stepOwner` | `string` |  |
| `Supervisor` | `strategy` | `string` | Strategy |

### `std-throttle`

pass at most one INPUT per intervalMs. The first INPUT passes at once as PASSED and opens the interval; INPUTs inside it count as suppressed. With trailing on, the last interval that suppressed anything ends with one more PASSED. Replaces the retired async/throttle operator.

```clojure
uses Throttle from "std/behaviors/std-throttle"
```

Entity: `ThrottleGate` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Throttle` | `INPUT`, `TIMER_DUE` | `PASSED`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Throttle` | `intervalMs` | `number` | Interval (ms) |
| `Throttle` | `trailing` | `boolean` | Pass the trailing INPUT? |

### `std-timeout`

race one keyed ask against a deadline. START carries the ask's CallKey, which the caller makes with the as cast and runs its call-service or http under; the first of SUCCEEDED, FAILED or the deadline wins. On the deadline the atom cancels that key itself (cancel-call) and then emits TIMED_OUT; an outcome after the deadline is ignored. Replaces the retired async/timeout operator.

```clojure
uses Timeout from "std/behaviors/std-timeout"
```

Entity: `TimeoutRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Timeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Timeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `Timeout` | `stepOwner` | `string` |  |
| `Timeout` | `timeoutMs` | `number` | Deadline (ms) |

<a id="organisms"></a>

## organism

### `std-status-lifecycle-control`

Status lifecycle control — infra molecule pairing std-status-lifecycle's StatusMachine, which deliberately surfaces no UI of its own. Pure presentational: shows the current status and one button per legal next move (config.transitions filtered on config.currentStatus), emitting ChangeStatusRequested with the picked move's id/from/to on click. Driven entirely by config (currentStatus/recordId/transitions) rather than a bound entity, so a host embeds it inline at the record it's viewing (currentStatus={@entity.status} recordId={@entity.id} transitions matching the paired StatusMachine's own config.transitions) and points that StatusMachine's `listens` at this trait's emit (`<Composer>.ChangeStatusRequested -> ChangeStatusRequested`) instead of at a dead declared-only event.

```clojure
uses StatusLifecycleControl from "std/behaviors/std-status-lifecycle-control"
```

Entity: `StatusControlItem` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StatusLifecycleControl` | `TRANSITION_REQUESTED` | `ChangeStatusRequested`, `TRANSITION_REQUESTED` |
| `StatusLifecycleControlInlineBadgeRender1` | none | none |
| `NotFoundNotFoundHero` | `HERO_PRIMARY`, `HERO_SECONDARY` | `CTA_PRIMARY`, `CTA_SECONDARY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StatusLifecycleControl` | `currentStatus` | `string` | Current status |
| `StatusLifecycleControl` | `recordId` | `string` | Record id |
| `StatusLifecycleControl` | `transitionLabels` | `[string]` | What do the move buttons say? |
| `StatusLifecycleControl` | `transitions` | `[TransitionSpec]` | Which status moves are allowed? |
| `StatusLifecycleControlInlineBadgeRender1` | `amount` | `number` | Amount |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaBusy` | `boolean` | Aria-busy |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaCurrent` | `string` | Aria-current |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaDescribedby` | `string` | Aria-describedby |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaExpanded` | `boolean` | Aria-expanded |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaHidden` | `boolean` | Aria-hidden |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaLabel` | `string` | Aria-label |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaLabelledby` | `string` | Aria-labelledby |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaLive` | `string` | Aria-live |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaPressed` | `string` | Aria-pressed |
| `StatusLifecycleControlInlineBadgeRender1` | `ariaSelected` | `boolean` | Aria-selected |
| `StatusLifecycleControlInlineBadgeRender1` | `className` | `string` | Class Name |
| `StatusLifecycleControlInlineBadgeRender1` | `dir` | `string` | Dir |
| `StatusLifecycleControlInlineBadgeRender1` | `enter` | `string` | Enter |
| `StatusLifecycleControlInlineBadgeRender1` | `enterDelay` | `number` | Enter Delay |
| `StatusLifecycleControlInlineBadgeRender1` | `icon` | `icon` | Icon |
| `StatusLifecycleControlInlineBadgeRender1` | `iconAsset` | `ui-badge::BadgeIconAsset` | Icon Asset |
| `StatusLifecycleControlInlineBadgeRender1` | `label` | `ui-badge::StringOrNumber` | Label |
| `StatusLifecycleControlInlineBadgeRender1` | `lang` | `string` | Lang |
| `StatusLifecycleControlInlineBadgeRender1` | `onRemove` | `event` | On Remove |
| `StatusLifecycleControlInlineBadgeRender1` | `removeLabel` | `string` | Remove Label |
| `StatusLifecycleControlInlineBadgeRender1` | `role` | `string` | Role |
| `StatusLifecycleControlInlineBadgeRender1` | `size` | `string` | Size |
| `StatusLifecycleControlInlineBadgeRender1` | `skeleton` | `string` | Skeleton |
| `StatusLifecycleControlInlineBadgeRender1` | `tabIndex` | `number` | Tab Index |
| `StatusLifecycleControlInlineBadgeRender1` | `variant` | `string` | Variant |
| `NotFoundNotFoundHero` | `alignment` | `string` | Alignment |
| `NotFoundNotFoundHero` | `backdropContent` | `render-ui` | Backdrop |
| `NotFoundNotFoundHero` | `backgroundPosition` | `string` | Background photo focus |
| `NotFoundNotFoundHero` | `backgroundSrc` | `string` | Background photo |
| `NotFoundNotFoundHero` | `command` | `string` | Command |
| `NotFoundNotFoundHero` | `copyContent` | `render-ui` | Copy block |
| `NotFoundNotFoundHero` | `edgeBottom` | `string` | Bottom edge |
| `NotFoundNotFoundHero` | `edgeColor` | `string` | Edge fill |
| `NotFoundNotFoundHero` | `edgeTop` | `string` | Top edge |
| `NotFoundNotFoundHero` | `eyebrow` | `string` | Eyebrow |
| `NotFoundNotFoundHero` | `headline` | `string` | Headline |
| `NotFoundNotFoundHero` | `height` | `string` | Height |
| `NotFoundNotFoundHero` | `illustration` | `string` | Illustration |
| `NotFoundNotFoundHero` | `illustrationContent` | `render-ui` | Illustration block |
| `NotFoundNotFoundHero` | `landmark` | `string` | Landmark |
| `NotFoundNotFoundHero` | `lede` | `string` | Supporting text |
| `NotFoundNotFoundHero` | `look` | `string` | Look |
| `NotFoundNotFoundHero` | `mediaAlt` | `string` | Media alt text |
| `NotFoundNotFoundHero` | `mediaContent` | `render-ui` | Media block |
| `NotFoundNotFoundHero` | `mediaPosition` | `string` | Media position |
| `NotFoundNotFoundHero` | `mediaSrc` | `string` | Media image |
| `NotFoundNotFoundHero` | `primaryHref` | `string` | Primary action link |
| `NotFoundNotFoundHero` | `primaryLabel` | `string` | Primary action label |
| `NotFoundNotFoundHero` | `reveal` | `string` | Reveal |
| `NotFoundNotFoundHero` | `secondaryHref` | `string` | Secondary action link |
| `NotFoundNotFoundHero` | `secondaryLabel` | `string` | Secondary action label |
| `NotFoundNotFoundHero` | `sideContent` | `render-ui` | Side-by-side body |
| `NotFoundNotFoundHero` | `stackedContent` | `render-ui` | Stacked body |
| `NotFoundNotFoundHero` | `surface` | `string` | Surface |
| `NotFoundNotFoundHero` | `texture` | `boolean` | Texture |

---

← [Storage](../../reference/behaviors/store.md) · [Connectors](../../reference/behaviors/connect.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/flow)
