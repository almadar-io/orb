## What this file is for
Lines: 1-65

This is the barrel file of the providers folder: it holds no logic and only re-exports names from sibling modules, so a consumer imports them all from one place. The header says OrbitalProvider is the usual choice because it combines every required provider.

The first exports are OrbitalProvider and its props type, a comment explaining why theme and slot context values are not re-exported here, then OrbitalThemeProvider, the design theme provider and hook, the current page path provider with its context, hook and props type, RenderSlotProvider and useRenderSlot, and the user exports: UserProvider, UserContext, useUser, useHasRole, useHasPermission, useUserForEvaluation, ANONYMOUS_USER and three types. The editor focus provider and the entity schema provider with its hooks follow.

TypeScript lets a barrel mix value exports and type exports. The inline type modifier on a name marks it as erased at build time, and the comments explain that the bundler's dedupe plugin redirects other chunks' imports to this barrel, so the barrel must expose the full public API or those imports dangle.

```mermaid
flowchart LR
A[providers index] --> B[OrbitalProvider]
A --> C[OrbitalThemeProvider]
A --> D[UserContext]
A --> E[EntitySchemaContext]
A --> F[11 more modules]
```

## Server bridge, selection and kernel engine
Lines: 66-92

The server bridge exports cover ServerBridgeProvider, useServerBridge and four types including the deprecated transport alias and AccessTokenProvider. Next come SelectionProvider, SelectionContext and the two selection hooks, with the context type exported separately through export type. The barrel also surfaces EntityBindingContext and its snapshot hook, the kernel engine provider family, the loader and module types re-exported from lib/kernel-wire, and the awaiting skeleton context.

The export type form re-exports only types, which a compiler can drop entirely.

## Audio, verification and access
Lines: 94-131

A comment records that the FetchedDataProvider family was removed because no real provider tree mounted it, and that pattern components now get entity data through an entity prop. The audio scheduler functions readAudioClock, resetAudioScheduler and scheduleAudio are exported for the audio/schedule and audio/clock host asks. Then come VerificationProvider with mapServerEffectResults, GameAudioProvider with its context and hooks, PageAccessHost, and the arbitrary class compiler provider with its hook, reset function and style id constant.

## The last export
Lines: 132-136

A comment notes that EventBusContextType lives in hooks/event-bus-types to avoid a duplicate export. The file ends by exporting RowSetResolverProvider, useRowSetResolverHandle and useRowSetResolver. The rest of the package imports provider names from this barrel, and each implementation lives in the module it names.

```mermaid
flowchart LR
A[Application] --> B[providers index]
B --> C[ServerBridge]
B --> D[SelectionProvider]
B --> E[audio-scheduler]
```
