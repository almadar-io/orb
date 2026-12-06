## What this file is for
Lines: 1-31
This file is the native Dioxus body of the media-gallery pattern. Its doc comment says it mirrors the web component MediaGallery.tsx. It sits among the organisms of the Dioxus renderer in the Rust shell. It shows a grid of images with an optional header, selection, a broken image fallback and a lightbox viewer.

The imports bring in cn for class joining, the registry, number_value, object_value, pattern_spec, EventSink and the BOX_ATOM_BASE class constant from the renderer module, the Dioxus prelude, helper functions, Value, and BTreeSet from the standard library. MediaGalleryRenderer is a unit struct. GalleryProps derives Props, Clone and PartialEq.

Media is a plain struct holding id, src, optional alt, thumbnail and caption, and the original row Value. It derives Clone and PartialEq so the component can compare it.

```mermaid
flowchart LR
A[MediaGalleryRenderer] --> B[Gallery]
B --> C[items_of]
C --> D[Media]
B --> E[lightbox spec]
```

## Reading the items
Lines: 33-92
image_url takes an Option of a Value reference. The question mark on the matched expression returns None early when there is no value. A string is used as a URL directly, and any other value is searched for a url key. display turns a value into text, falling back to format_value, defined elsewhere. text_or_none drops empty strings.

items_of builds a Vec of Media. When the items prop is not empty, each item is mapped field by field. Otherwise it reads the entity array, using srcField and captionField names from props with defaults, and uses the index as an id when a record has none. Both branches use iterator map followed by collect to build the vector.

## The Gallery component states
Lines: 94-150
Gallery is a Dioxus component. It creates a signal for the open lightbox index, an Option of usize, and a signal holding a BTreeSet of ids whose images failed to load. A sorted set suits this because membership is checked often and order never matters.

The wrapper closure renders any spec inside a base box with shared root attributes. with_class adds an optional className. The component then returns early for three states: a loading state when isLoading is set, an error state when an error prop exists, and an empty state when there are no items and no upload button. Each returns the result of wrapper over a pattern_spec, so the three states reuse the registry's existing patterns instead of drawing their own markup.

## Header, grid options and the lightbox
Lines: 152-307
Options are read from props: title, actions, selectable, selected ids, selection event name, column count, aspect ratio and surface. A match on the column count and on the aspect string picks class names, with a wildcard arm for defaults.

The header is built with bool then. It holds an upload button, one badge box per action, and an optional title, laid out in nested hstack specs. A count badge shows how many items are selected. The lightbox spec is a pattern_spec with an images array, the current index, an isOpen flag and a close action. Its view is rebound to a Callback closure that sets the lightbox signal to None, so a close event from the viewer closes it. The signal is read by calling it as a function, which subscribes the component.

```mermaid
sequenceDiagram
participant U as User
participant G as Gallery
participant L as lightbox
U->>G: click item
G->>L: set index
L->>G: close event
G->>G: lightbox set None
```

## Rendering each tile
Lines: 309-420
The rsx macro builds the root div and the grid. For each item it computes the selected state, a border tone, a label, an alt text and a source that prefers the thumbnail. Broken images are looked up in the failed set.

The pick closure is built in its own block that moves cloned copies of the id, row, selection list and event name into it. With selectable on, it computes the next selection by filtering or chaining an iterator and sends the selection event. Otherwise it opens the lightbox at that index. It always sends MEDIA_SELECT with the row. The closure is cloned once more so both the click handler and the keyboard handler can own a copy. The key handler reacts to Enter and space and prevents the default browser action.

Each tile shows either a fallback icon or an img element whose onerror handler inserts the id into the failed set. It also has a hover zoom icon, an optional caption gradient and a check mark when selected. The lightbox is rendered after the grid with its own view.

## Renderer impl and crate use
Lines: 422-440
An inherent impl gives NAME a value of media-gallery. The DioxusPatternRenderer impl returns it from pattern_name and mounts Gallery with cloned props, an owned view and the registry. The entity argument is unused. The crate registry registers this renderer by name. The lightbox, loading, error, empty, button, badge and typography patterns it uses are defined elsewhere.
