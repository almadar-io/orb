## What this file is for
Lines: 1-25
This file draws a feature card on iOS: an icon, a title, a description and optionally a link, shown inside a card. FeatureGridRenderer in the same folder builds a grid of these. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. FeatureCardMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the openURL action from the environment, which opens a URL with the system.

The body reads the href and asks AtomKit.navigate for a target tuple with an event, a payload and an href. The card is interactive when the variant is interactive and an href exists, and external when it is interactive and the target has no event, which means a plain web address. It draws a CardRenderer child. For an external link it adds a tap gesture that opens the URL, with the button trait. Otherwise the card is returned as it is, and navigation inside the app goes through the event of the card.

```mermaid
flowchart LR
A[href] --> B[navigate target]
B -->|event| C[internal action]
B -->|no event| D[openURL]
```

## Card props and content
Lines: 27-55
cardProps takes the target as a labelled tuple parameter. It builds a dictionary with the variant, padding from the size and a children array that holds the content node. When the card is interactive and not external, it adds the action and the payload. AtomKit.child then makes the child node.

content builds the inside as plain node dictionaries. It adds an icon node when the props have an icon, a heading typography node for the title and a muted body node for the description. When an href exists and the variant is not interactive, it adds a ghost link button with the Learn more label or a custom label, built by AtomKit.linkProps. All of this goes into a vertical stack node. The method returns a description of a view tree as data and not views, and the registry elsewhere draws it, which is the pattern many molecules use.

## The renderer entry point
Lines: 58-65
FeatureCardRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
classDiagram
class FeatureCardMoleculeView
class CardRenderer
FeatureCardMoleculeView --> CardRenderer : draws
```
