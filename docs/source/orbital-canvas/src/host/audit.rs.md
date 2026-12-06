## What this file is for
Lines: 1-25
This module measures text contrast on what is actually painted. It first draws a frame without any text, then compares every text color against the pixels behind it using the WCAG ratio. It extends SceneHost from the parent host module.

ContrastFinding is a struct that derives Serialize, so a finding can be sent as JSON. It holds the text, size, weight, an Option of f32 ratio, the required ratio and a rect. The ratio is None when nothing is painted behind the text. fails uses Option::is_some_and to say whether a ratio exists and is below required.

required_ratio, defined shortly after, is a plain function: 3.0 for large text (24 or more, or 18.66 and above with weight 600 or more), else 4.5.

```mermaid
flowchart LR
A[ContrastFinding] --> B[fails]
C[required_ratio] --> A
```

## Stripping texts out of a packet
Lines: 26-112
TextProbe is a private struct that records one text: index, string, size, weight, the colors it uses, an optional halo color and its rect. ContrastProbe holds the text-free packet and the list of probes.

bare takes a slice of DrawCommand, a mutable Vec of probes and a flag, and returns a new Vec. It is recursive and matches on the command enum. A Text command, or a Blurred command that wraps a Text (a match guard using a double dereference), is recorded and dropped from the output. Wrapper variants like ClipGroup, AdditiveGroup, Faded, Shadow and Target are rebuilt with their children passed through bare again. Target passes false so texts drawn into an offscreen target are not audited. Everything else is cloned unchanged.

```mermaid
flowchart LR
A[bare] --> B[Text]
A --> C[ClipGroup]
A --> D[Faded]
A --> E[Target]
A --> F[3 more kinds]
```

## Probing and measuring
Lines: 114-225
probe_text uses let-else to destructure a Text command, and returns if it is some other variant or fully transparent. It clones the command, removes the halo, and asks command_bounds for a box. It counts how many characters the color runs cover, adds the base color only when some characters remain uncovered, and adds each run color once.

ContrastProbe::measure maps each probe to a ContrastFinding. worst_ratio converts the rect to pixel coordinates with a scale factor, clamping with min and max, and walks the RGBA buffer. It skips pixels that are not fully opaque, blends the halo color over the pixel when one exists, and keeps the smallest wcag_ratio across all text colors. Slices come from get with a range, so an out-of-range index is skipped rather than panicking.

```mermaid
sequenceDiagram
participant P as ContrastProbe
participant W as worst_ratio
participant C as wcag_ratio
P->>W: probe and pixels
W->>C: color and backdrop
C-->>W: ratio
W-->>P: smallest ratio
```

## The SceneHost entry points
Lines: 227-268
contrast_probe takes the whole frame packet, returns None without a scene, replaces its draw commands with the output of bare and returns a probe. contrast_readback_size picks the host viewport in physical pixels or falls back to the packet's size.

contrast_audit_all creates a headless Canvas, sets its viewport, renders the text-free packet to RGBA and measures. It returns crate::Result, so a missing GPU adapter is an error, never an empty pass. contrast_audit filters the findings with the fails method, passing a path to a method as the closure.

## How the crate uses this file
Lines: 268-268
It is a verification tool for the scene host. Callers such as the C API or tests call contrast_audit to find texts that fail WCAG 2.2 AA. The contrast module that holds wcag_ratio and the vector module that holds command_bounds are defined elsewhere.
