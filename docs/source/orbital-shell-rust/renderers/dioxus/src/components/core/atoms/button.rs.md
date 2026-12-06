## What this file is for
Lines: 1-14
This file renders the button pattern for the Dioxus renderer. A button can show a label or child patterns, left and right icons, a loading state, and either act as a real button element or as a link. It exports button_class, so that other renderers that need the same look can reuse it.

## The icon spec helper
Lines: 15-50
icon_spec builds a pattern spec as a core Value object. If an asset is given, the spec describes an atlas-image with a size and an alt text found by find_map over the keys name and category. Otherwise it looks for an icon name under the given list of keys, and the question mark operator returns None when there is none. The helper returns Option of Value, and None means no icon is shown. The spec is data that the registry renders later.

## Button classes
Lines: 51-84
button_class is pub(crate), so it can be used anywhere in this crate but not outside it. It reads the variant and size, and one match on the variant gives the colour classes for secondary, ghost, danger, success, warning, link, default and the primary fallback. The destructive name is an alias, written with a pipe pattern. The size class depends on the variant, because links are not sized like buttons. The loading flag adds a progress cursor. Everything is joined by format and merged with the className prop.

## Reading props
Lines: 85-137
ButtonRenderer implements DioxusPatternRenderer with NAME set to button. render reads disabled, isLoading, the html type, the action, an optional href filtered to non empty, and an optional iconAsset that must have a non empty url. It builds left and right icon specs and a spinner spec through pattern_spec, a helper from the renderer module. The action payload defaults to an empty object. The sink, which sends events to the program, and the navigate callback are copied out of the view.

## Attributes and content
Lines: 138-173
passthrough_attrs builds the list of attributes from props, with defaults for aria-busy and aria-disabled when the button is busy or disabled. When the props have no data-testid and an action exists, the code pushes a generated one named action followed by the action name, so tests can find the button. The children are read, and a label is used only when there are no children. The content is an rsx fragment with an optional spinner, the left icon, the children or label, and the right icon.

```mermaid
flowchart LR
A[props] --> B[button_class]
A --> C[icons and label]
B --> D[a or button]
C --> D
```

## Link or button
Lines: 174-212
If an href exists, an anchor is returned early. Its onclick closure does nothing but prevent the default when disabled or busy, otherwise it calls the sink with the action, and for hrefs starting with a slash or hash it calls the navigate callback and prevents the browser default, so the app routes inside itself. Otherwise a button element is returned, with a click handler that checks the disabled and busy flags before emitting the action. The attribute list is spread into the element with the two dots syntax.

The registry, defined elsewhere, registers this renderer, and other renderers call button_class for matching styles.
