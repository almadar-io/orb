## What this file is for
Lines: 1-22
This file draws the wizard navigation molecule for the iOS shell's SwiftUI renderers: the bottom bar of a wizard with a Back button, a Step n of m caption and a Next or Complete button. The tier comment marks it as a molecule styled only by theme tokens.

WizardNavigationMoleculeView is a View struct with props, an onEvent closure and the theme from the environment. A private method button builds one ButtonRenderer. It starts with a var dictionary typed as a string to AnyCodable map, holding the variant, label, action, a local flag that is true when the event name starts with AtomKit.localEvent, the disabled flag and a payload with the current and total step. Because the dictionary is a var, it can then be changed: when an icon is given, it adds a rightIcon or leftIcon key depending on the trailing flag. The method returns a ButtonRenderer using AtomKit.child to merge these values with the parent props.

```mermaid
flowchart LR
A[props] --> B[button values]
B --> C[ButtonRenderer]
```

## The body
Lines: 24-49
body reads the current step, the total, a validity flag with default true, a compact flag, and last, which is true on the final step. A VStack shows a divider and an HStack. The HStack has the Back button when showBack is true, disabled on the first step, flexible spacers, the caption built by string interpolation, and one primary button on the right.

On the last step the right button is Complete, shown when showComplete is on; on other steps it is Next, shown when showNext is on. Both are disabled when isValid is false. Event names come from the onBack, onNext and onComplete props with defaults of WIZARD_BACK, WIZARD_NEXT and WIZARD_COMPLETE. Padding depends on compact. The outer onEvent is passed through, so the caller, such as the wizard container, decides what each press means.

```mermaid
stateDiagram-v2
[*] --> First
First --> Middle : next
Middle --> Last : next
Last --> [*] : complete
```

## How the rest of the crate uses it
Lines: 52-59
WizardNavigationRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent. The wizard container molecule in a sibling file calls this renderer directly.
