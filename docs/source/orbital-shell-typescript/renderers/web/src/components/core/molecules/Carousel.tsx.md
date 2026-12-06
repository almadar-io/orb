## What this file is for
Lines: 1-87
Carousel.tsx defines the Carousel molecule: a scrolling container with snap points, swipe gestures, keyboard paging, arrow buttons and dot indicators. The header adds that a vertical orientation with fullHeight makes a full-screen feed, and that loadMoreEvent asks for the next page a few slides before the end. It has no entity binding.

useSafeEventBus wraps useEventBus in try and catch and returns a no-op object with emit, on and once if the call throws, which is what happens outside an EventBusProvider. CarouselItem is a default slide shape of optional id, title and image.

CarouselProps is generic over T with a default of CarouselItem, written CarouselProps<T = CarouselItem>. A generic type parameter lets one component take items of any type while the render function stays checked against the same type. The props include items, renderItem and a children function fallback, autoPlay, an interval, showDots, showArrows and loop. The JSDoc tag @notification marks slideChangeEvent and loadMoreEvent, and @payloadFor links slideChangePayload to its event. orientation, fullHeight, loadMoreAhead, hasMore, isLoadingMore and className finish the list.

```mermaid
classDiagram
CarouselProps --|> A11yProps
CarouselProps --> CarouselItem : default item
CarouselProps --> EventEmit : slideChangeEvent
Carousel --> CarouselProps
```

## State, slide movement and swipe
Lines: 89-183
Carousel is an arrow function with a type parameter: the form <T = CarouselItem,> includes a trailing comma so that the file, which is TSX, does not read the angle bracket as JSX. Defaults are set in the destructuring. The component keeps several refs and states: the active index, the scroll container, the root, a top offset, an interval ref and a load request marker.

safeItems falls back to an empty list when items is missing, with a comment explaining that async data in the preview path should not crash the page. emitSlideChange stores the announced index in a ref and emits UI: plus the slide change event with the index and the extra payload spread.

scrollToSlide checks for reduced motion with matchMedia and picks auto or smooth behaviour, guards for a missing scrollTo, and scrolls by the container size times the index on the right axis. goToSlide wraps around when looping, otherwise clamps with Math.max and Math.min, then sets state, scrolls and emits. goNext and goPrev call it. useSwipeGesture maps swipes to next and previous, with up and down for the vertical case and a threshold of 40.

## Auto-play, scroll sync and loading more
Lines: 185-245
An effect starts an interval when autoPlay is on and there is more than one slide. Inside the state updater it computes the next index, then uses setTimeout to scroll and emit outside the updater, as the comment says, to avoid a stale closure. The cleanup clears the interval.

handleScroll syncs the active index when the user scrolls by hand. It divides the scroll position by the slide size, rounds, and announces the change only when the position is within one pixel of a snap and the index differs from the last announced one, so passing over a card stays silent. A second effect emits the load more event when the active slide is within loadMoreAhead of the end, hasMore is set, no load is in flight, and the current slide count was not already requested. The ref remembers the count at which it asked, so the same page is not requested twice.

A useLayoutEffect measures the top offset of the root for the vertical full height feed and re-measures on resize, so the height can be set from the viewport below the element's top edge.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Scrolling : swipe or arrow
Scrolling --> Settled : snap reached
Settled --> Idle : emit slide change
Settled --> Idle : maybe emit load more
```

## Keyboard, derived flags and the markup
Lines: 247-321
handleKeyDown picks ArrowDown and PageDown for next in the vertical case, or ArrowRight otherwise, with the matching previous keys, prevents default and moves. hasPrev and hasNext are true when looping or when not at an end. If there are no slides the component returns null, which fits its return type of React.ReactElement or null.

The root Box has role region, an aria-roledescription, tab index 0 and the key handler. When the feed is viewport bound it sets a height with calc and the svh unit. The inner track is a scrolling flex box with scroll snap in both class and style, and pointer handlers from the swipe hook. Each slide is a Box that does not shrink, snaps to its start, and renders the content from renderItem or children through the expression (renderItem ?? children)?.(item, index).

## Arrows and dots
Lines: 323-409
The previous and next arrows are ghost Buttons shown when showArrows is on, a neighbour exists and there is more than one slide. Their positions and chevron icons differ by orientation, and they carry translated aria-labels. The dot indicators form a tablist: each dot is a Box with role tab, aria-selected, a roving tabIndex that is 0 only for the active one, a size that grows for the active dot and pressableProps that call goToSlide. The last line sets displayName by casting the generic component to React.FC, since a generic arrow function does not accept the property directly.

## How the rest of the crate uses it
Lines: 409-409
Carousel is used by patterns that show a series of cards, with renderItem written in the language as a function over @item fields. The swipe hook, the event bus and the Box atom are defined elsewhere.
