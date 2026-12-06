## What this file is for
Lines: 1-24
law_reference_tooltip.kt defines LawReferenceTooltipRenderer, the Compose function for the law-reference-tooltip pattern. Its children are tappable content, and tapping them opens a small tip that names a law, an article and a clause. It is in generated.patterns.core under atoms. Imports add background, clickable, FontWeight and Role. The signature is the shared one.

## Reference data
Lines: 25-33
The function reads the palette, the reference object with jsonObject, the children and a var open by remember and mutableStateOf. Each field of the reference, law, lawName, article and clause, is read with a safe call and an elvis operator giving an empty string when the object is null, so a missing reference never crashes.

summary is built from a list of three values: the law name or, if empty, the law code, then the article, then the clause. filter drops the empty ones and joinToString joins the rest with a slash. It becomes the accessibility label.

```mermaid
flowchart LR
A[reference] --> B[law name]
A --> C[article]
A --> D[clause]
B --> E[summary]
C --> E
D --> E
```

## The trigger and the tip
Lines: 34-60
A Column holds a Row that is clickable with the Button role and the summary as the click label. The click toggles open. The row draws the node's children through RenderChild.

When open is true, a Surface is drawn below with an inverted look: the foreground as background and the page background as text color, a small shape and the popover shadow depth from LocalAlmadarElevation. Inside, the law name in bold appears when there is a name or code, and a second line shows the article and clause joined with a comma.

The tip is not a real popup window. It is drawn in the flow below the trigger, which keeps it simple and keeps it inside the same accessibility tree.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : tap
Open --> Closed : tap
```

The registry maps law-reference-tooltip here, and no event is sent, since the open state is local to the composable.
