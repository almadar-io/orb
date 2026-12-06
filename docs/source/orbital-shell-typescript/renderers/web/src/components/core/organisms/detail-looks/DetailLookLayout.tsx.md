## What this file is for
Lines: 1-31

DetailLookLayout arranges the pieces of a record detail page in one of eight page layouts. The header says DetailPanel (another file) computes the pieces, such as the header, key figures, field sections, prose and footer, along with the declared region data. A look only arranges them, using existing core components, and it never fetches data and never guesses a region from data.

The imports include runtime and type items from the core package (isFileValue, EntityRow, EntityWith, FieldValue), layout primitives, and several molecules: Lightbox, MapView, Tabs, WizardProgress, ReplyTree and TableView, plus the Timeline organism from the folder above. DetailLook is a union of eight string literals, and a comment explains each one: panel, profile, showcase, workflow, map, ledger, conversation and workspace.

## Types for regions and pieces
Lines: 33-95

DetailStage is a value and label pair for one step of a lifecycle. DetailTab has an id, a label and either a list of declared fields or content passed in as a React node.

DetailLookRegions lists the data a look may read, and the doc comment says every member is declared by the author. Fields name record fields for the cover image, the media, the stage, the latitude and longitude; others hold lists such as stages, activity, line items with columns, a thread of reply rows and extra tabs. For several of them there is a content alternative that lets another trait supply the already built node. EntityWith and TimelineItem are generic or imported types from elsewhere.

DetailLookPieces holds the pre-built nodes and a renderFields function. A function type as a field lets the parent hand back a rendering capability, so this file does not need to know how a field is drawn. DetailLookLayoutProps combines the look, the record (possibly undefined), a title, the regions and the pieces.

```mermaid
flowchart LR
A[DetailPanel] --> B[DetailLookLayout]
C[DetailLookRegions] --> B
D[DetailLookPieces] --> B
```

## Reading fields and media
Lines: 97-161

fieldString reads a named, possibly nested, field of the record with getNestedValue and returns it only if it is a non-empty string. fieldNumber returns numbers as they are, and converts a numeric string by checking that it is not blank and not NaN, using Number.isNaN. Both return undefined for a missing record or name, so the caller can treat all failures the same way.

mediaImages turns one field value into a list of images for the Lightbox. An inner function one accepts a string URL, an uploaded file value, narrowed with the isFileValue guard so that only image mime types are used, or an object with src and caption. Arrays are mapped and filtered with a type predicate, written as the arrow function with the return type i is LightboxImage, which makes the compiler remove null from the result type.

ShowcaseMedia is a component with an index and an open state. It shows the current image as a button that opens the Lightbox, and a row of thumbnails when there is more than one image, each with an aria-pressed state and a ring on the current one. The index is clamped with Math.min so it stays valid if the list shrinks.

## The layout function
Lines: 163-331

DetailLookLayout destructures the pieces and builds lineItemsNode, which exists when line items are composed in or when both rows and columns are declared. Then it branches on the look, with one if per look and a default layout at the end that stacks header, figures, sections, prose and footer.

Profile adds a cover image above the pieces. Showcase puts the media beside the header, figures and sections in a two-column grid. Workflow finds the current stage index with findIndex and draws a WizardProgress when the stage was found, then line items, prose and an activity section, from composed content or a Timeline. Map reads the latitude and longitude and draws a MapView with a single marker only when both are numbers. Ledger puts line items and totals after the sections. Conversation puts the thread, from composed content or a ReplyTree or an empty message, in a wide column beside the facts. Workspace builds an overview tab and the declared tabs, using renderFields for tabs that only name fields, and shows them in underline style Tabs. Each look gives its root a test id such as detail-look-profile.

How the crate uses it: DetailPanel, a sibling organism in the parent folder, computes the pieces and calls this component with the chosen look.
