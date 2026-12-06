## What this file is for
Lines: 1-52
AnnotatedMedia is a molecule for reviewing an image, a video or live content by pinning numbered comments at positions. Clicking the media asks for a new pin at that spot, and for a video at that second. The JSDoc includes @capabilities and @accessibleName tags that tooling reads.

The imports are React, the types A11yProps, AssetUrl and EventEmit from core, and cn, domPassthrough, useEventBus and useTranslate from the core barrel. AnnotatedMediaType is a union of image, video and content. AnnotatedPin has a required id and optional x and y percentages, a time, a label and a resolved flag. Two type aliases, AnnotatedPlacePayload and AnnotatedPinPayload, give the shapes of event payloads, and EventEmit takes those as a generic argument so placeEvent and pinSelectEvent are tied to their payloads. AnnotatedMediaProps lists src, mediaType, title, pins, activePinId, placing, the two events, className and children.

```mermaid
classDiagram
AnnotatedMediaProps --|> A11yProps
AnnotatedMediaProps --> AnnotatedPin : pins
AnnotatedMediaProps --> EventEmit : placeEvent
AnnotatedMedia --> AnnotatedMediaProps
```

## Helpers and the placement handler
Lines: 54-94
round1 rounds to one decimal and clamp limits a number to 0 through 100. The component defaults mediaType to image, pins to an empty array and placing to true. It keeps a ref to the video element and a duration state.

place is a useCallback handler. It returns early unless placing is on and a place event exists. It reads the frame's bounding box. For live content it uses the scroll size, since the content may be larger than what is visible. It exits if the size is zero, pauses the video if there is one, and emits UI: plus the event name with x and y as percentages, clamped and rounded, and the playback time, or 0 for images. useCallback with a dependency list returns the same function until a dependency changes.

## Pin selection and styling
Lines: 96-117
select is a function that returns a handler, a curried closure over a pin. The handler stops propagation so the click on a pin does not also place a new pin. If the pin has a time and a video exists, it seeks to that time and pauses. Then it emits the pin select event with the id.

pinClass combines base classes, a muted look for resolved pins and a ring for the active one through cn, which drops falsy arguments. placed keeps pins that have both x and y, and timed, for videos only, keeps pins with a time.

```mermaid
sequenceDiagram
participant U as Reviewer
participant M as AnnotatedMedia
participant B as EventBus
U->>M: click media
M->>B: emit UI:placeEvent x y time
U->>M: click pin
M->>B: emit UI:pinSelectEvent id
```

## The rendered media and timeline
Lines: 119-176
The root div forwards safe DOM attributes. The frame is a region with an aria-label from the title or a translated default, and a crosshair cursor when placement is on. The body is a conditional chain: children for content, a video with controls for video, an img otherwise. The video records its duration on load and prevents default clicks so playback controls do not clash with placement. For live content, a transparent overlay is added over it when placing, so the content is only interactive while placing is off.

Placed pins render as absolute buttons positioned by percentage, numbered by their index in the pins array, with a label for hover and aria-pressed for the active one. When a video has timed pins and a known duration, a timeline bar shows buttons placed along it by time divided by duration.

## How the rest of the crate uses it
Lines: 178-178
displayName is set at the end. The file only emits events and holds no comment data. A trait elsewhere keeps the pins and sets placing, activePinId and the pin list. The event bus and the pattern registry are defined elsewhere.
