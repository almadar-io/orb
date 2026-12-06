## What this file is for
Lines: 1-51
VideoEmbed is an atom that plays a YouTube video by id, or embeds any player page by URL. It can fire a ready event, a play event and an error event through the event bus. The file starts with three exported payload type aliases: VideoReadyPayload, VideoErrorPayload and VideoPlayPayload, each a small object type.

The doc comment before VideoEmbedProps includes a capabilities tag, a list of phrases that tools use to find the component. VideoEmbedProps extends A11yProps and documents each field: videoId, src, title, six message strings, autoplay, controls, start, and the three event props. The events are typed EventEmit with the payload types above, so the declared payload shape is checked against what the code sends.

## Typing the YouTube API
Lines: 53-98
The file declares its own small interfaces for the parts of the YouTube IFrame API it uses: YouTubePlayer with a destroy method, YouTubePlayerOptions with the video id, the player variables and three event callbacks, and YouTubeApi with a Player constructor type. A constructor type, written new followed by parameters, describes something callable with new.

A declare global block adds two optional fields to the Window interface, YT and onYouTubeIframeAPIReady. Declaration merging lets this file extend a built-in interface.

loadYouTubeApi returns a Promise of the API. It returns the existing global if present, or a cached promise stored in a module-level variable, so the script is only loaded once. Otherwise it builds a new promise: it saves any earlier ready callback and chains it, resolves when the global appears, adds a script tag for the API URL, and on a script error clears the cache and rejects so a later attempt can retry.

```mermaid
sequenceDiagram
participant C as VideoEmbed
participant L as loadYouTubeApi
participant Y as YouTube script
C->>L: call
L->>Y: add script tag
Y->>L: ready callback
L->>C: API resolved
```

## Error keys and props
Lines: 100-130
YOUTUBE_PLAYING is the state code 1. ERROR_KEYS is a Readonly Record from numeric error codes to translation keys, with two codes sharing the not embeddable key. The component takes defaults of no autoplay, controls on and start zero. It reads the bus and translate function, and keeps a ref to the host div.

errorMessages maps translation keys to caller-provided override strings.

## Stable event callbacks
Lines: 131-155
A ref named announce holds the latest events, bus, translate function and messages, reassigned each render. Three useCallback functions with empty dependency lists, fireReady, firePlay and fireError, read from that ref when they run. They stay the same function across renders, so the player effect does not restart just because an event prop changed. fireError uses the caller message, or the translation of the key, with the or operator.

## The player effect
Lines: 157-189
The effect runs only for a videoId. It appends a fresh div to the wrapper and keeps a player variable and a cancelled flag. It calls loadYouTubeApi and uses then with two callbacks. On success, unless cancelled, it creates a Player with the options and three events: ready fires the ready event, a state change to playing fires the play event, and an error maps its code through ERROR_KEYS, with nullish coalescing to a playback failed key. On failure it reports that the API is unavailable. The cleanup sets cancelled, destroys the player and removes the node, which protects against a late promise result after unmount.

## Rendering
Lines: 190-224
The frame class forces a 16 to 9 aspect ratio and makes a child iframe fill it. With a videoId, a region div with an aria-label holds the player. Without one it renders an iframe when src exists, with permissions and an onLoad that fires the ready event, or a no video label otherwise. The comment on errorEvent says a plain URL never fires errors, because a browser reports no load failure for a page frame. Lesson-style molecules elsewhere in the crate embed videos with this atom.
