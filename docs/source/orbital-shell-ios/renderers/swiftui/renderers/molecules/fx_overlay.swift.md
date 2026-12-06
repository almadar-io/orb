## What this file is for
Lines: 1-31
This file draws short visual effects on top of a screen in the iOS shell: confetti, flashes, glows, floating text, sparkles, and a shake. It lives in the SwiftUI renderers under molecules, the tier for grouped containers styled by tokens only.

FxOverlayNodeView is the view for a single effect. Its stored properties are item, the effect description as AnyCodable, tickMs, pinnedMs, and onEvent. The doc comment explains that pinnedMs is a native-only test seam: when an at prop is given it freezes one frame, otherwise the live clock runs. A State property named born records the creation time, and State keeps a value alive across view rebuilds.

Computed properties read the item. id comes from the string key, scale from size, anchor is a CGPoint built from x and z or y, and lifeMs multiplies the largest of maxTtl, ttl and one by tickMs. The private tint function turns a color name into a Color through AtomKit.cssColor, and lerp is plain linear interpolation.

## Driving the clock
Lines: 32-45
The body is a Group that branches on the optional pinnedMs using if let, Swift's optional binding that unwraps a value only when present. When pinned, it calls effect with that elapsed time and a progress clamped between zero and one with min and max.

When not pinned, it wraps the effect in a TimelineView with the animation schedule, which re-runs its closure every display frame. Elapsed milliseconds are the difference between the frame date and born. Hit testing is switched off so effects never swallow taps.

```mermaid
flowchart LR
A[Item props] --> B[Pinned or live]
B --> C[Elapsed and progress]
C --> D[Effect view]
```

## The effect switch
Lines: 47-117
The effect function is a ViewBuilder with a switch over the effect name, defaulting to sparkle. Confetti builds AtomConfettiBurst from particles made by AtomFx.confetti seeded with the item id, so the look is deterministic. Flash is a tinted fill whose opacity eases out. Streak-glow is a blurred stroked rectangle whose opacity rises then falls in two phases. Float-text calls floating, and shake draws nothing here because the shake is applied elsewhere.

The floating function shows the message as bold text that fades in over the first fifteen percent, then out, while its position rises. GeometryReader gives it the available size so the anchor, stored as fractions, can be turned into points.

The sparkle function loops over a particle count. Each particle gets its offset, size and delay from AtomFx.hash01, a hash of the id and an index, so the same effect always scatters the same way. A particle is drawn only once its delay has passed.

```mermaid
stateDiagram-v2
[*] --> Sparkle
Sparkle --> Confetti : confetti
Sparkle --> Flash : flash
Sparkle --> Glow : streak-glow
Sparkle --> Text : float-text
```

## The shake modifier
Lines: 120-140
FxOverlayShake conforms to ViewModifier, a protocol whose body takes the wrapped content and returns a new view. It holds a token, lifeMs, pinnedMs and its own born date. A static array of offsets drives the motion.

The body uses a TimelineView that is paused when the token is empty or a frame is pinned, and applies an x offset from shift. The shift function splits time into six slots, eases within a slot, and interpolates between neighboring entries of the offsets array. Calling id with the token resets the view whenever a new shake id arrives.

```mermaid
sequenceDiagram
participant M as ShakeModifier
participant T as TimelineView
M->>T: token and life
T->>M: frame date
M->>T: x offset
```

## The molecule and how it is used
Lines: 142-191
FxOverlayMoleculeView filters the items prop to entries that have an id and whose space is not world, so world space effects are left to another renderer. The layer function stacks one FxOverlayNodeView per item in a ZStack, clipped, hit test free, and hidden from accessibility.

The body reads tickMs, defaulting to 500, and finds the last item whose effect is shake. If children are given, it renders them with the shake modifier and the layer as an overlay. Otherwise it overlays the layer on a clear view with a minimum height. FxOverlayRenderer at the end is the ViewBuilder entry returning AnyView; the renderer registry elsewhere in the shell calls it.
