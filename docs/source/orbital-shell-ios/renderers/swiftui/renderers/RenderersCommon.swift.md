## What this file is for
Lines: 1-3
RenderersCommon holds helpers shared by every pattern renderer in the iOS shell's SwiftUI layer. It imports Foundation and SwiftUI. It adds typed readers to the AnyCodable value type, two view modifiers for accessibility ids, the event envelope builder, and the RenderChild function.

AnyCodable itself is defined elsewhere. From its use here it is an enum with cases such as string, int, double and dict, and accessors such as dictValue, intValue, doubleValue, boolValue, stringValue and arrayValue.

## Typed prop readers on AnyCodable
Lines: 4-42
An extension block adds methods to AnyCodable. Extensions in Swift add behavior to an existing type without subclassing it.

The string method reads a key from the dictionary and switches over the value. A string returns as is, an int becomes text, and a double becomes an integer string when it is finite, whole and under 1e15, otherwise its plain description. Anything else returns the default. The switch is an exhaustive pattern match with a default arm.

The int, float and bool methods read the key and use optional chaining with the double question mark default, so a missing or wrongly typed prop gives the default instead of an error. The children method accepts an array, a lone string wrapped into one text node, or a lone dictionary wrapped into an array. The merging method copies the dictionary, applies overrides and returns a new dict value, using Swift's value semantics for the copy.

```mermaid
flowchart LR
A[AnyCodable] --> B[string]
A --> C[int float bool]
A --> D[children]
A --> E[merging]
```

## Verification ids and the event envelope
Lines: 44-74
An extension on View adds verificationId, which sets the accessibility identifier, and verificationContainer, which first makes the view an accessibility element that contains its children and then sets the identifier. These ids let a test driver find elements by the names in VerificationIds.

The function eventEnvelope builds the one payload shape every renderer must send to onEvent. The doc comment explains it: a dictionary with sourceTrait copied from the props, and actionPayload taken from the props' own declared object, else from the payload argument, else omitted. The code does this with an if let chain over optionals. The envelope is a var dictionary returned as a dict value. The page reads these two keys to route the event to the right trait.

```mermaid
flowchart LR
A[props] --> B[sourceTrait]
A --> C[declared actionPayload]
D[payload argument] --> E[envelope]
B --> E
C --> E
```

## RenderChild and how it is used
Lines: 76-84
RenderChild is a free function marked with the ViewBuilder attribute, which lets the body use if and else to return different view types. A string child becomes a Text. A dictionary child with a type string is passed to CorePatternRegistry.renderer(for:) and called with the child, a nil modifier and the onEvent closure. The onEvent parameter is marked escaping because the callee may store it past the call.

Nearly every container renderer in the shell calls RenderChild for its children, so this file is the recursion point of the whole renderer tree. The helpers on AnyCodable are used by every pattern file, and VerificationIds supplies the names for the accessibility identifiers.
