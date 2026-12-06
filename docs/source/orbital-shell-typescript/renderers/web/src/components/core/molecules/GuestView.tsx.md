## What this file is for
Lines: 1-43

GuestView is a React component in the web renderer of the TypeScript shell. It paints the user interface of a guest program, one opened by a program open operation, inside the view of the program that opened it, called the opener. The header says it only paints: a click on a control inside it is routed by the kernel to the opener as a deliver event carrying the guest, an address, an event and a payload.

The header describes several behaviors. The guest's own traits are the ones named by an at-trait reference inside its paint, so the view holds its own scoped slot provider, seeded with every paint the guest made. Every slot the guest paints renders inside the view and never in the host page. An in-app link inside the guest is emitted as a navigate event, not handled by the host router. The guest paints in the theme its program declares, unless the opener passes its viewer's choice. A guest opened as split runs its client traits in a kernel of its own and posts each server leg to the opener.

The imports show how much the file depends on other packages: a logger, react-router's useInRouterContext, kernel wire checks from the core package, a channel transport and an AskedLoader from the shell runtime, blobs helpers, several providers and hooks. All are defined elsewhere. The first line after imports creates a logger named for this component.

## Data types
Lines: 44-96

GuestPaintEntry has the slot a trait painted, the trait name, the orbital that declares it, an embedded flag and the painted content, which is a pattern node, a string or null. GuestLegAnswer is the answer to one server leg, either a response text or an error. GuestLazyAnswer answers a lazy page request, with the page's program or a blob marker, or an error. GuestHostDispatch describes something the guest's host did for this viewer, with a kind that is a string literal union of dispatch and push, a client id, a target of origin or peers, optional request, response and emitted payloads, and a sequence number.

Optional fields that only apply to one kind are marked with a question mark and described in comments. A discriminated union with one variant per kind would make the compiler enforce that, but here a single interface with optional fields is used.

## The props
Lines: 97-145

GuestViewProps has the guest handle, the source trait, optional roots, a deliver event key, an optional navigate event, a route, the list of paints, a theme, a theme override, and a group of props only for split guests: the client program, leg events, lazy page events, host dispatches, a moved event for transitions, a sign in event, a signed in flag and an epoch. Many are EventKey values, which are names of events declared on the opener trait. The comments state repeatedly that the kernel emits those events and never the renderer.

## Seeding the guest's paints
Lines: 146-196

SeedGuestPaints is a component that renders nothing and returns null. It reads the slots from useUISlots and keeps them in a ref assigned on every render. A useLayoutEffect, which runs before the browser paints, reconciles the paints. A Set of keys, made from the slot and trait joined with a null character, finds paints the guest no longer holds, and clears them with clearBySource, unless the slot is a notification slot.

For each current paint with content, unwrapPattern splits the content into a bare trait reference, a pattern type and props. The props go through convertFnFormLambdasInProps. Then a helper decides: an embedded trait's inline paint is stored with updateTraitContent so it shows where an at-trait reference names it, while a portal or page root paint calls render into its slot. A null content clears the entry.

OrbPreview is loaded with React.lazy and a dynamic import, so it is fetched only when a split guest needs it. Three constants are stable empty arrays. emittedEventOf reuses the kernel's own response check by wrapping a value in a response object, and programOf reads a program from a blob if it is a blob marker.

```mermaid
flowchart LR
A[GuestPaintEntry] --> B[unwrapPattern]
B --> C[Embedded in trait frame]
B --> D[Slot render]
C --> E[UI slot context]
D --> E
```

## The split guest
Lines: 197-322

GuestMove is a type for one transition report. SplitGuest takes many props and runs the guest's client program in a kernel of its own. A ref keeps the first program value, set once with the nullish assignment operator, because a repaint hands over an equal program that must not restart it. A memoized AskedLoader emits a lazy event for each file the view asks for, and an effect hands the answers back and reports them taken.

A channel transport is built with useMemo. Its post function answers a register message at once through a queued microtask, and turns each send message into a leg event on the bus with a leg id made of the guest, the epoch and the message id. A set of listeners in a ref receives replies. Effects deliver leg answers by parsing the answer text and checking the id prefix, deliver host dispatches and pushes in sequence order, using a ref of the highest folded sequence number, and report what was taken. Malformed ones are logged and skipped.

The component also gathers the moves the guest's kernel makes, batches them in a microtask and emits them, with a flag that records whether the viewer has pressed or typed in the view. It gives the guest its own kernel engine, using an isolated copy, so the memory is freed when the guest closes. It renders OrbPreview inside Suspense with the transport, loader and callbacks.

```mermaid
sequenceDiagram
SplitGuest->>Bus: leg event
Bus->>Opener: leg request
Opener->>Bus: leg answer
Bus->>SplitGuest: legAnswers prop
SplitGuest->>Bus: legTaken event
```

## The GuestView component
Lines: 323-381

GuestView reads the event bus and whether it is inside a router. It keeps the host's base href in state and uses a frame ref. useInAppLinkInterceptor, defined elsewhere, catches in-app links inside the frame and calls onPath, which emits the navigate event with the guest and route. orbitalsByTrait is a Map built from the paints by flatMap, keeping only paints with a string orbital.

When both a program and a leg are given, the component returns a frame with a SplitGuest keyed by the guest and epoch, so a new epoch remounts it. Otherwise it renders the guest's paint. It pairs each child with its root trait: the roots list, or the single source for one child. If the counts do not match it logs a warning. Paired children are wrapped in TraitScopeProvider with the orbital and trait, so controls name their painter.

The tree is an EntitySchemaProvider, a fresh UISlotProvider seeded with the paints, an optional probe of the host's href base, and a frame with a theme provider and a UISlotRenderer in inline HUD mode. When a route exists, a CurrentPagePathProvider supplies it. The file ends with displayName and a default export.

The opener's programs create this view through a pattern. The kernel routes its events, and the providers and hooks used here are defined elsewhere in the renderer.
