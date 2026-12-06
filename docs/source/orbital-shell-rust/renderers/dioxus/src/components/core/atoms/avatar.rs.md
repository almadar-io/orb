## What this file is for
Lines: 1-13
This file renders the avatar pattern: a round or square picture that falls back to initials or an icon, with an optional status dot and a count badge. AvatarRenderer is a unit struct, and the imports are the standard set for an atom renderer in this folder.

## The AvatarVisual component
Lines: 14-39
AvatarVisual is a Dioxus component declared with the component attribute, so its parameters are its props. It keeps a signal image_failed that starts false. use_signal creates a reactive cell that survives re-renders. If a source exists and the image has not failed, it renders an img with an onerror handler that sets the signal, which triggers a re-render into the fallback. Otherwise it renders either the initials in a coloured div or an icon glyph. This is a simple state machine driven by a signal.

```mermaid
stateDiagram-v2
[*] --> Image
Image --> Fallback : onerror
Fallback --> Fallback : stays
```

## Reading props
Lines: 40-130
The render method maps the size string to three Tailwind style class strings through match expressions: the avatar box, the status dot and the badge. The default arm covers every other value.

Initials are taken from the initials prop or derived from the name. The derivation splits on whitespace, takes the first character of the first and last words, and for a single word takes its first two characters, then uppercases the result. The match arms have different types of expressions but both give a String, and to_uppercase applies to the whole match, which shows that a match is an expression.

The icon name is converted to a glyph by icon_name_to_glyph, with user as the default. The status colour uses color_class from the sibling status_dot module. The badge is a match on the Value enum: integers and numbers above ninety nine show as 99+, and strings pass through. use_initials is true when initials exist and either no icon was given or initials were given explicitly. The action and its payload are cloned out of props, and the event sink is copied from the view.

## Building the element
Lines: 131-143
The final rsx builds an outer div carrying the shared root attributes, an inner div with the merged class and an aria label, and an onclick handler. The handler is a move closure that calls the sink with the action name and payload when both exist. The AvatarVisual gets a key equal to the src, so changing the source resets its failure state. A status span and a badge span are placed conditionally.

The registry, defined elsewhere, registers AvatarRenderer under the name avatar.
