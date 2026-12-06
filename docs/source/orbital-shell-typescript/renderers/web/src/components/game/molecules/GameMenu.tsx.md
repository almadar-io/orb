## What this file is for
Lines: 1-29
This file defines GameMenu, a title screen or pause menu molecule. It shows a logo, a title, a subtitle and a list of choice buttons. It uses Box, Card, Typography, GameIcon and the navigation and event bus hooks from the core folder, and the ChoiceButton atom.

MenuOption is a type alias, not an interface, defined as an intersection: EventPayload from core and an object type. EventPayload is a core type for event data, so an option can carry extra fields that are passed along to the program. The fields are optional id, label, event of type EventKey, navigatesTo, variant, disabled and subLabel.

```mermaid
flowchart LR
A[GameMenu] --> B[ChoiceButton]
A --> C[useEventBus]
A --> D[useNavStack]
E[GameOverlayContext] --> A
```

## Props and context
Lines: 31-57
GameMenuProps extends the aria attributes minus A11yProps and A11yProps. It has title, subtitle, options (readonly array), menuItems as an alias, onSelect as a legacy callback, background, logo and className.

GameOverlayContext is an exported React context created with false. The comment says it is true inside the overlay layer of GameShell, where the menu is a banner over the arena and not a full screen. createContext takes the default value that components see without a provider. DEFAULT_MENU_OPTION_KEYS is a readonly array of three default options with translation keys and event names such as NEW_GAME.

## The component
Lines: 59-101
The title falls back to a translated default. The default options are built with t and the options chain picks options, then menuItems, then the defaults. useEventBus, useNavStack and useContext on the overlay context supply the rest.

handleOptionClick is a useCallback. For one option it emits an event on the bus under UI: with the option as the payload, calls the legacy callback if given, and calls navStack.goTo when navigatesTo is set. The comments call the bus the closed circuit pattern: the event flows into the program, which decides what to do.

```mermaid
sequenceDiagram
ChoiceButton->>GameMenu: onClick
GameMenu->>EventBus: UI event with option
GameMenu->>onSelect: legacy callback
GameMenu->>NavStack: goTo page
```

## Rendering
Lines: 103-166
The outer Box has a data attribute data-game-menu. In an overlay it only centres its content. Otherwise it is a full-screen area with padding, and a default background class when no background is passed. The background prop goes into inline style.

A bordered Card holds the logo, the title with a text shadow, an optional subtitle, and one ChoiceButton per option with the one-based index and disabled flag. Keys use the index. Two blurred decorative circles sit behind, absolutely positioned and ignoring pointer events. The file ends with a displayName.

## How the crate uses it
Lines: 166-166
GameShell, defined elsewhere, provides the overlay context. The subLabel and variant fields of MenuOption are declared but this file does not read them.
