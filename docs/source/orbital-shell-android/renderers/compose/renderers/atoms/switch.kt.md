## What this file is for
Lines: 1-27
switch.kt defines SwitchRenderer, the Compose function for the switch pattern, a toggle with a sliding thumb, an optional label and two possible events. It draws its own track and thumb instead of using Material's Switch, so the theme controls its look. It is in generated.patterns.core under atoms. Imports add animateDpAsState, RoundedCornerShape, shadow, toggleable and Role. The signature is the shared one.

## State and the toggle
Lines: 28-43
The function reads the palette and the incoming checked value, from checked or defaultChecked. var checked by remember(incoming) holds local state that resets when the host sends a new value. label, disabled, the onChange event name, which defaults to the string change, the name and an action are read next.

toggle is a lambda taking the new Boolean. It stores the value and always sends the change event with eventEnvelope and a payload with checked. If an action exists, it also sends the action: merged is the declared actionPayload object, or an empty one, plus a checked entry using the plus operator on maps, and the envelope is built with props.merging so the merged payload replaces the declared one. So a switch can notify both a generic change event and a specific action.

```mermaid
sequenceDiagram
participant User
participant Switch
participant App as onEvent
User->>Switch: tap
Switch->>App: change event
Switch->>App: action with checked
```

## Track and thumb
Lines: 44-77
A Row is made toggleable with the Role.Switch semantic role, the disabled flag and the toggle callback, and gets a tag from the field name or the change event, and the aria label. Inside, sizes are derived from one unit, the default icon size: the track height is one and a half units, the thumb one and a quarter, and the inset is half the difference.

thumbOffset comes from animateDpAsState, a Compose function that animates a Dp toward a target when it changes, here the travel distance when checked and zero otherwise. The by keyword reads it as a plain value. The track is a Box with a fully rounded shape from RoundedCornerShape(percent = 50), dimmed when disabled and filled with primary when checked and muted otherwise. The thumb is an inner Box moved by offset, sized, shadowed with the theme's interactive elevation and filled with the background color. A label Text follows when a label exists.

```mermaid
stateDiagram-v2
[*] --> Off
Off --> On : toggle
On --> Off : toggle
```

The registry maps switch here.
