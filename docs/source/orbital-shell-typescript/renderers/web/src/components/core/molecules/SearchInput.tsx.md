## What this file is for
Lines: 1-41

This file defines SearchInput, a search box with an icon, a clear button, a loading spinner, optional suggestions and a compact full-screen mode for phones. It sits in the web renderer's molecules folder and composes the Input, Spinner, Button, Badge and Typography atoms with the sibling Modal molecule. It can also bind to a query singleton, shared search state read through a hook, so a list and a search box can share one query.

SearchSuggestion is an exported interface with a label, a value, an optional description, and an optional badge with a variant type borrowed from the Badge atom through an inline type import. The at-minWidth doc tag on SearchInputProps is read by tooling elsewhere.

## Props
Lines: 42-115

SearchInputProps extends two things at once: the standard HTML input attributes, with the type key and the A11yProps keys removed through Omit, and A11yProps itself. Omit with a union of keys builds a type without those properties, which avoids conflicts between the DOM's and the project's definitions of the same attribute names.

The props are value for controlled mode, onSearch, debounceMs, isLoading, placeholder, clearable, event, entity and query. The event field has the type EventEmit with a search term and optional entity, so a program can name an event for submits. The doc says suggestions turn the box into a combobox where the arrows move, Enter or a click picks and Escape closes. suggestionEvent carries the value and label of a pick. expandOnCompact adds a phone mode.

## State, submit and clear
Lines: 116-204

The component destructures its props, and the leftover attributes in props are spread onto the Input later. compact is true only on a mobile width and when expandOnCompact is set. State holds the expanded flag, whether the list is open, the active suggestion index, the search text and a debounce timer. The initial text comes from the query singleton, then the value prop, then an empty string, through the nullish operator. The timer type is NodeJS.Timeout, which comes from Node typings rather than the browser's number.

An effect copies the singleton's search text into local state when it changes.

submit is the single place that reports a search. It sets the singleton search, calls onSearch, and, when an event is configured and is not the canonical name SEARCH, emits UI: plus that event with the term and, if present, the entity, using a conditional object spread. It also emits the canonical UI:SEARCH event when an event, an entity or a query is configured, so entity lists and tables can react, and the comment says this avoids a double emit.

handleChange updates the text, restarts the debounce timer, opens the list and sets the timer to call submit after the delay. handleClear clears the text and the singleton, cancels the timer, closes the list, submits an empty term so lists show everything again, and emits UI:CLEAR_SEARCH.

```mermaid
sequenceDiagram
Input->>handleChange: onChange
handleChange->>submit: after debounceMs
submit->>queryState: setSearch
submit->>eventBus: emit UI SEARCH
```

## Suggestions and keyboard
Lines: 205-255

shown is the suggestions or an empty array, and listVisible needs the list to be open, at least one suggestion and non-blank text. pick closes everything and emits the suggestion event with value and label.

handleKeyDown handles the arrows with modulo wrap: down moves to the next item and wraps to the first, up moves to the previous and wraps to the last. Escape closes the list. Enter prevents the default form submit, picks the active suggestion if there is one, and otherwise cancels the debounce and submits the current text at once.

Two effects sync a controlled value into state when no query is bound, and clear the timer on unmount.

```mermaid
stateDiagram-v2
[*] --> listOpen : handleChange
listOpen --> active : ArrowDown
active --> listOpen : ArrowUp
active --> [*] : pick
listOpen --> [*] : Escape
```

## Rendering and compact mode
Lines: 256-362

renderBox takes a fullScreen flag and returns the whole control, so the same markup serves both modes. The Input gets the icon, the clear behavior and its ARIA attributes. When suggestions are provided, a conditional spread adds role combobox, aria-expanded, aria-controls and the active descendant id. The caller's own onKeyDown, onFocus and onBlur are wrapped so both the component's logic and the caller's handler run. The list is a ul with option items. Items act on mouse down with preventDefault, because a click would first blur the input and close the list. Each shows a label, an optional badge and an optional description. A spinner sits at the right while loading.

When not compact, the function returns renderBox with false. In compact mode it returns a button that looks like a field, and a Modal in full-screen look that holds renderBox with true and a cancel button.

The component is exported by name with a displayName. Lists, tables and grids that react to UI:SEARCH are defined elsewhere.
