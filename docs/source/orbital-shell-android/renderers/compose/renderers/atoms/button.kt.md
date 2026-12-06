## What this file is for
Lines: 1-24
button.kt defines ButtonRenderer, the Compose function for the button pattern. It is the main clickable control of the Android renderers and handles variants, sizes, icons, a loading state, event dispatch and link navigation. It lives in generated.patterns.core under atoms. The extra imports bring in MutableInteractionSource, LocalUriHandler and TextDecoration.

The signature is shared by all renderers: props as a JsonElement, a Modifier and an onEvent callback that takes an event name and an optional payload.

## Reading props and the click handler
Lines: 25-54
The function reads the palette and the density tokens from composition locals, then the label, action, disabled and isLoading props with the typed readers from RenderersCommon. leftIcon falls back to icon, and rightIcon to iconRight. A when on the size picks a minimum height from density. A MutableInteractionSource created inside remember is shared with almadarInteractiveShadow, which reads its pressed state to choose a shadow layer.

onClick is a lambda stored in a val. Nothing happens when the button is disabled or loading. Otherwise, when an action name exists it calls onEvent with eventEnvelope of the props. If an href exists and is not just an anchor, an absolute URL is opened with the system UriHandler, and a relative one sends the NAVIGATE_EVENT with the URL as payload.

## Content and the variant switch
Lines: 55-88
content is a composable lambda with RowScope as its receiver, which is the type Material buttons expect. It draws the left icon, the label and the right icon in a Row, with the label underlined for the link variant. While loading, the row is made fully transparent with almadarAlpha and a CircularProgressIndicator is drawn over it, so the button keeps its width. Content padding differs when there is no label.

control is a modifier chain with a minimum height, a verification tag from almadarActionId and an accessibility label. framed adds the interactive shadow.

```mermaid
flowchart LR
A[Props] --> B[onClick]
A --> C[content]
A --> D[control modifier]
B --> E[Material button]
C --> E
D --> E
```

## Choosing the Material button
Lines: 89-126
A when expression on the variant string chooses the Material component. secondary uses OutlinedButton with an accent border. ghost and link use TextButton. danger, destructive, success and warning use OutlinedButton bordered with the tone color from almadarTone. default uses FilledTonalButton with secondary colors. Anything else, including primary, uses a filled Button in the primary colors. Each branch passes the same onClick, shape, interaction source and content.

The borders are drawn with the host's almadarBorder modifier while the Material border parameter is set to null, so the theme's border style, such as dashed or double, applies.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Pressed : touch
Pressed --> Idle : release
Idle --> Loading : isLoading
```

In the crate, CorePatternRegistry maps button here, and AtomKit.kt's AlmadarButton, AlmadarLocalButton and AlmadarOverflow all call it with JSON props.
