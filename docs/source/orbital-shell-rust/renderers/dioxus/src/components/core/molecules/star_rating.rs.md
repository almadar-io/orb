## What this file is for
Lines: 1-38
This file renders the star-rating pattern, a row of stars the user can click, hover and move with the keyboard. The doc comment says it mirrors StarRating.tsx. StarRatingRenderer is a unit struct, and StarProps carries props, view and registry.

js_number prints a whole number without a decimal point, matching JavaScript. emit_change takes an optional sink, an optional action name and a payload, and sends the new value. It uses let else to return early if either is missing, copies the payload object with cloned, adds a value field, and calls the sink.

```mermaid
flowchart LR
A[Stars component] --> B[hover signal]
A --> C[star spans]
C --> D[emit_change]
D --> E[sink]
```

## Stars: state and props
Lines: 39-84
The Stars component makes a signal named hover holding Option<f64>. The None::<f64> turbofish names the type of the empty value. It reads the value, the maximum number of stars, read only and the precision. A match on size gives a pixel size, an icon size and a gap.

The label falls back from aria-label to label to a computed text such as Rating 3 out of 5, with or_else and unwrap_or_else. display is the hover value if a hover is active, and the real value otherwise, using Option::unwrap_or. The attrs are the shared attributes with role, aria-label and tabindex removed so the component can set its own.

## Keyboard and slider roles
Lines: 85-111
The root div has role img when read only, and role slider otherwise, with aria-valuemin, aria-valuemax, aria-valuenow and aria-valuetext. Each of these attributes is an Option, so None removes the attribute from a read only rating. The keyboard handler matches on the key: right and up add a step, left and down remove one, Home goes to zero and End to the maximum. The step is half a star in half precision mode. min and max keep the value in range, and prevent_default stops the page from scrolling.

## Drawing each star
Lines: 112-170
A for loop over 0..max draws a span per star. The fill is the display value minus the index, clamped between 0 and 1, so a star is full, half or empty. An empty star spec is always drawn, and a filled star spec on top of it when the fill is at least a half. For a half fill, the filled star gets a style with a clip path that shows only the left half. Specs are rendered through registry.render_spec.

Each span has a click handler that sends the star number, and a mouse move handler that works out whether the pointer is on the left half using element_coordinates, and sets hover. In half mode an extra transparent span covers the left half, and its click handler calls stop_propagation and sends a half value. Because several closures need the action and payload, they are cloned for each one.

```mermaid
sequenceDiagram
participant U as User
participant S as star span
participant H as hover signal
participant K as sink
U->>S: move over star
S->>H: set hover
U->>S: click
S->>K: action with value
```

## The renderer
Lines: 171-190
An impl block gives StarRatingRenderer a NAME constant, and the impl of DioxusPatternRenderer returns it and wraps Stars. The registry maps star-rating to this renderer, and number_value, object_value and EventSink are defined in the renderer module.
