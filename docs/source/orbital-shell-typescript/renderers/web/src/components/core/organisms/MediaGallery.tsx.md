## What this file is for
Lines: 1-33

MediaGallery is a React organism in the web renderer of the TypeScript shell. It shows images in a grid, opens a lightbox when one is clicked, and can let the reader select several items. The header comment lists the contract every organism in this folder follows: entity binding, events sent through the event bus, loading and error props, and a className for styling.

The imports show the layering. Types such as A11yProps, EventKey, AssetUrl and EventEmit come from the core package, which owns the language types. UI building blocks (Typography, Badge, Button, Icon, Box, VStack, HStack, cn, useEventBus, useContentSurface, useTranslate) come from a single core module of the renderer, and the state molecules (LoadingState, ErrorState, EmptyState, Lightbox) come from the sibling molecules folder. The file starts with a 'use client' directive, which marks it as client-side code.

## Props and item types
Lines: 34-93

MediaItem is an intersection type: it takes EntityRow and adds required id and src fields plus optional alt, thumbnail, mediaType, caption and fileSize. An intersection type combines the members of several types into one that has all of them.

MediaGalleryAction describes a header action with a label, an optional event key and a variant. MediaGalleryProps extends DisplayStateProps (defined in the local types file) and the standard aria attributes, with Omit used so that the A11yProps version wins where the two overlap. Omit builds a new type by dropping named keys.

Notable props are entity (an array of rows), items, columns restricted to a literal union from 2 to 6, selectable, selectedItems, selectionEvent typed as EventEmit with a selection payload, aspectRatio, and srcField and captionField that name which record fields hold the image URL and caption.

Two constant lookup tables, COLUMN_CLASSES and ASPECT_CLASSES, are typed as Record maps from a key to a Tailwind class string. The renderer never computes a layout itself; it only picks a class.

```mermaid
flowchart LR
A[MediaItem] --> B[MediaGalleryProps]
C[MediaGalleryAction] --> B
D[DisplayStateProps] --> B
B --> E[MediaGallery]
```

## State, callbacks and entity normalization
Lines: 101-171

MediaGallery is a function component typed as React.FC. Its parameter list destructures props and gives defaults, such as three columns, a square aspect ratio, and the selection event name SELECTION_CHANGE. Everything not destructured is collected in rest and later passed to domPassthrough.

Hooks come first. useContentSurface decides whether to paint a themed surface behind the block. useEventBus gives the emitter. useState holds the lightbox index (a number or null) and a ReadonlySet of image ids that failed to load. A hook is a function that attaches state or context to a component and must be called in the same order every render.

handleImageError uses the functional form of the state setter: it receives the previous set, returns it unchanged if the id is present, and otherwise builds a new Set. Returning a new value instead of mutating keeps React's change detection working.

handleItemClick is wrapped in useCallback so its identity is stable while its dependencies are unchanged. In selectable mode it toggles the id in the selection and emits UI: plus the selection event name with the new list. Otherwise it opens the lightbox at that index. In both cases it also emits UI:MEDIA_SELECT with the row.

The items value is computed with useMemo. If items were passed it uses them. Otherwise it maps entity rows into MediaItem objects, calling resolveImageUrl on the source and thumbnail fields. Optional fields are added with conditional spreads so that absent values are left out of the object rather than set to undefined.

## Early returns for loading, error and empty
Lines: 173-204

Before the main view, three guard branches return early: a LoadingState while isLoading is true, an ErrorState carrying error.message, and an EmptyState with the image icon when there are no items and no upload button. Each is wrapped in a Box that spreads domPassthrough(rest), a helper from core that forwards only attributes meant for the DOM.

Text is not hard-coded: each message goes through the t function from useTranslate, using keys such as display.noMedia. This is the translation pattern used across the organisms.

## The grid, selection and lightbox
Lines: 206-347

The main return calls contentSurface.provide with a fragment. That call wraps the tree in a context so that nested blocks know they already sit on a surface. Inside is a VStack with an optional header row (title, upload Button with action MEDIA_UPLOAD, and action badges), a selection-count badge, and the grid Box.

Each item is a Box with role button, tabIndex 0 and aria-pressed, and a keyDown handler that treats Enter and Space as a click. Items that failed to load show a placeholder icon; others show an img with lazy loading and an onError that records the failure. A hover overlay with a zoom icon, a caption scrim and a checkmark badge for selected items follow. Eslint comments mark the intentional use of white text over dark scrims.

After the grid, a Lightbox receives the images mapped from items, the current index, and an isOpen flag derived from the index not being null. The file ends by setting displayName, which gives the component a readable name in developer tools.

How the crate uses it: this component is one entry in the organisms folder, exposed to the renderer's component registry, so a program's render effect naming this pattern is turned into this React component. Its events travel over the event bus with the UI: prefix, which is how the kernel receives them.
