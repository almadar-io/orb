## What this file is for
Lines: 1-22
This file is the default-build body of the video-embed pattern. The header says it reproduces the web VideoEmbed DOM for a player that is not playing, and that a research-video feature replaces it with a playing anchor. It sits in the core atoms folder of the Dioxus renderer crate.

VideoFrameRenderer is a unit struct. Its pattern_name returns "video-embed", the same name the other video renderer uses, so the build features decide which one is registered.

## Choosing what to draw
Lines: 23-39
The frame class is built with cn from a fixed aspect-ratio list plus the className prop. Three optional strings are read, title, videoId and src, each passed through Option::filter to treat empty strings as absent.

If a video id exists, the function returns early. The label is the title or the text Video player. The passthrough attributes are collected into a Vec of Attribute and filtered, so role and aria-label from callers cannot clash with the ones set here. The result is an empty region div with a data-pattern attribute, which an overlay can later fill. An early return keeps the main path flat.

```mermaid
flowchart LR
A[props] --> B[videoId]
B -->|present| C[empty region div]
B -->|absent| D[src check]
```

## The src and empty cases
Lines: 40-66
Without a video id, a match on the src Option has two arms. Some builds an iframe inside the frame div, with allow permissions for autoplay, fullscreen and picture-in-picture. The src string is moved into the match arm by value, which consumes the Option. None draws a centered message, noVideoLabel or No video selected, in a muted flex box, where the class is built by joining the frame with extra classes.

Both arms use the attrs spread so caller attributes land on the outer div. The registry, defined elsewhere, uses this renderer when the research overlay is not compiled in.

```mermaid
stateDiagram-v2
[*] --> HasVideoId
[*] --> HasSrc
[*] --> Empty
HasVideoId --> Region : empty div
HasSrc --> Iframe : iframe
Empty --> Message : label
```
