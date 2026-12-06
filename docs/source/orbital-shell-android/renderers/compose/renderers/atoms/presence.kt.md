## What this file is for
Lines: 1-14
presence.kt defines PresenceRenderer, the Compose function for the presence pattern, a wrapper that shows or hides its children with an enter and exit animation. It is in generated.patterns.core under atoms. The extra import of animation core brings in tween. The signature is the shared one.

## Timing and transitions
Lines: 15-30
The function reads the children, the show flag (default true) and the animate flag (default true). The duration is the theme's normal duration when animating and zero otherwise, so turning animation off needs no separate code path. Two tween specs share that duration, one for floats and one for IntOffset.

slides is true for the animations slide-up, drawer and toast, checked with three string comparisons. The enter transition is fadeIn plus slideInVertically, using a lambda that offsets by a quarter of the height, when sliding, and plain fadeIn otherwise. The exit transition is the mirror: fadeOut plus slideOutVertically, or plain fadeOut. The plus operator on transitions combines them, and the lambda argument is passed in trailing form.

```mermaid
flowchart LR
A[animation] --> B[slides]
B --> C[fade and slide]
B --> D[fade only]
```

## Showing the children
Lines: 31-34
AnimatedVisibility takes the show flag, the two transitions and the modifier. When visible turns true it plays enter, and when it turns false it plays exit and then removes the content from composition. Inside, a Column draws each child at full width with RenderChild.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Visible : show true
Visible --> Hidden : show false
```

The registry maps presence here. Unlike animated-reveal, this atom has no events and no delay, it simply follows the show prop.
