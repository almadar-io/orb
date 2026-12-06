## What this file is for
Lines: 1-11
This Swift file is the iOS shell's renderer for the floating action button molecule. It lives in the SwiftUI renderers folder under molecules, the tier for grouped containers that are styled by design tokens only. The comment at the top states that tier rule.

The central type is FloatingActionButtonMoleculeView, a struct that conforms to View. A View in SwiftUI is a value type whose body property describes the interface for the current state. The struct holds props as an AnyCodable, a dynamic value type defined elsewhere, and onEvent, a closure that sends an event name and optional payload back toward the runtime. The theme comes from the environment through the Environment property wrapper, which injects a value from the view tree. A State property called expanded keeps the local open or closed flag.

## Layout and the expanded action list
Lines: 12-48
The body reads the actions array, the position string, and derives leading, top, and horizontal alignment flags from it. Swift's let bindings are immutable, and string helpers such as hasSuffix pick the corner.

A VStack lays out the speed dial. When expanded is true and there is more than one action, a ForEach walks the action indices. Each row is an HStack with a label chip and a round button. The chip goes before the button on the right side and after it on the left. Each button is a ButtonRenderer fed by AtomKit.child, a helper defined elsewhere that builds child props from the parent props plus overrides.

The onEvent closure passed to the button collapses the menu and then forwards the event, wrapping the nested actionPayload with eventEnvelope. Closures capture the enclosing view's state, which is how expanded gets set from inside the callback. Padding comes from theme spacing tokens, and a frame with an Alignment pins the whole stack to a corner.

```mermaid
flowchart LR
A[Props] --> B[Position flags]
B --> C[VStack]
C --> D[Action rows]
C --> E[Main button]
```

## The main button and its three cases
Lines: 50-101
The main function is marked ViewBuilder, an attribute that lets a function body return different view shapes through if and else branches. It handles three cases with an if, else if, else chain.

With no actions, it shows a single round button only if the icon prop is non empty, using the prop's own action. With exactly one action, it renders that action as the button, defaulting the icon to plus. With several actions, it renders a toggle button whose icon is x when expanded and plus otherwise, whose action is fab-toggle marked local, and whose event closure ignores its arguments and calls expanded.toggle. The accessibilityValue modifier reports expanded or collapsed to assistive technology.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Expanded : toggle
Expanded --> Collapsed : toggle
Expanded --> Collapsed : action chosen
```

## Helpers and the public renderer
Lines: 103-126
The private round function clips any button to a Circle and applies atomShadow with the popover elevation token. The chip function draws the label with AtomKit.typo, pads it, fills it with the card color, rounds it with the interactive radius token, and adds the card shadow.

The last item is the free function FloatingActionButtonRenderer. It takes props, an optional modifier, and an escaping onEvent closure, and returns AnyView, a type erased wrapper that lets different view types share one return type. The escaping keyword means the closure may outlive the call, which is needed because the view stores it. The modifier argument is ignored here.

The renderer registry elsewhere in the shell presumably looks this function up by pattern name. That wiring is defined outside this file.
