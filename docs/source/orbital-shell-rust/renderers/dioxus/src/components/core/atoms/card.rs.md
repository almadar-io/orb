## What this file is for
Lines: 1-10
This file renders the card pattern, a surface that holds a title, a subtitle and child patterns. It is one of the atoms of the Dioxus renderer. The imports include OwnedDioxusView, an owned version of the view type, which matters later because components need props that own their data.

## The card_class function
Lines: 11-50
card_class returns the root classes for a card, and it is pub(crate) so other bodies that emit their own card element can share it. It reads the variant and padding and matches each to class strings: elevated, interactive and a default surface for the variant, and none, small, large and a default for the padding. Two more matches read the look prop, such as ticket, invoice or chip, and the shadow prop, which uses as_deref to match on an Option of String as an Option of str. All pieces are formatted into one string and merged with the className prop through merge_class_name.

## The renderer
Lines: 51-73
CardRenderer is a unit struct with the NAME constant card. Its render method does not build the element itself. It returns a CardBody component with props that are clones of the props, an owned view made by view.to_owned, and a clone of the registry. A component needs owned props because Dioxus may call it again later, after the borrowed arguments of render are gone, and hooks such as use_context_provider are only allowed inside a component.

```mermaid
flowchart LR
A[CardRenderer] --> B[CardBody]
B --> C[card_class]
B --> D[children]
```

## The surface marker
Lines: 74-84
OnSurface is a Copy struct with no fields, used only as a context marker. The comment says that a card already paints a surface, so content blocks inside stay flat. CardBodyProps derives Props, Clone and PartialEq, which Dioxus needs to compare props and decide whether to re-render. The Value, OwnedDioxusView and registry types must therefore implement PartialEq.

## The CardBody component
Lines: 86-118
CardBody is written as a plain function with allow non_snake_case, because Dioxus components are named in capitals. It calls use_context_provider to make OnSurface available to all descendants, and turns the owned view back into a borrowed one with as_view. It reads title, subtitle, loading and action, and treats a card with an action as pressable, giving it role button and tab index zero through then_some.

The rsx output is a div with a click handler that sends the action with an empty payload, the shared root attributes spread in, a spinner when loading, a header block with an h3 and a paragraph when a title or subtitle exists, and then the children. The registry, defined elsewhere, holds this renderer under the name card.
