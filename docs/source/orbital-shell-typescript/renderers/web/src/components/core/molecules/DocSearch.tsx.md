## What this file is for
Lines: 1-34
DocSearch is a search input with an inline results dropdown for documentation sites. The header separates it from SearchInput. SearchInput emits bus events for filtering an entity list with a debounce. DocSearch works with a callback that returns results, has keyboard navigation and a popover list, and is meant for navigating docs, not filtering data.

The imports are the A11yProps type, React hooks, cn, layout atoms, Typography, Icon, Input, useTranslate and domPassthrough. DocSearchResult has a title, an href and an optional excerpt and category. DocSearchProps extends A11yProps with a placeholder, an onSearch callback and a className. onSearch may return an array or a Promise of an array, typed as a union, so synchronous and asynchronous sources both work.

```mermaid
classDiagram
DocSearchProps --|> A11yProps
DocSearchProps --> DocSearchResult : onSearch returns
DocSearch --> DocSearchProps
```

## State and the outside click
Lines: 36-63
DocSearch is a plain function. The placeholder defaults to a translated text through the nullish operator. State holds the query, the results, an open flag and the active index, starting at minus one. Two refs exist: one for the container element and one for the debounce timer, typed with ReturnType<typeof setTimeout> so it works in both browser and Node type settings.

An effect adds a mousedown listener to the document that closes the dropdown when the click lands outside the container, checked with contains. The cleanup function removes the listener. The empty dependency array means it runs once on mount.

## Searching with a debounce
Lines: 65-116
performSearch returns early with cleared state for an empty value or a missing callback. It calls onSearch with the trimmed query. If the answer is a Promise, detected with instanceof, it waits for it with then and sets results, the open flag and resets the index. The void operator marks that the promise is intentionally not awaited. A synchronous answer is handled directly.

handleChange stores the text, clears any pending timer and starts a new 300 millisecond timer, a debounce that avoids a search on every keystroke. handleFocus reopens the dropdown if results exist. navigateTo closes and clears everything, then sets window.location.href, a full page navigation, since this component does not use the shared navigation stack.

```mermaid
sequenceDiagram
participant U as User
participant D as DocSearch
participant S as onSearch
U->>D: type text
D->>D: wait 300 ms
D->>S: query
S->>D: results
D->>U: show dropdown
```

## Keyboard handling and cleanup
Lines: 118-155
handleKeyDown closes on Escape. When the list is closed or empty it does nothing else. ArrowDown and ArrowUp move the active index with wrap-around, using the functional form of setState. Enter takes the active row, or the first when none is active, and navigates to it. Each handled key calls preventDefault. A second effect clears the pending timer when the component unmounts, which avoids a state update on an unmounted component.

## The markup
Lines: 157-233
The root Box is relatively positioned, forwards DOM attributes and holds the container ref. The Input has type search, a search icon, the handlers and a clear control that is shown only when there is text, which resets the query, results and open flag. The dropdown is an absolutely positioned Box under the input, shown when open and non-empty. Each result is a Box with role option, hover and active styling and a click handler. It shows an optional category, the title and an optional excerpt that is truncated. A border separates rows except the last.

## How the rest of the crate uses it
Lines: 232-232
The function is exported by name. Docs layouts mount it in a header and supply onSearch from a search index, which is defined elsewhere. Note that the results use role option without a listbox parent in this file, so the accessibility structure is lighter than the CommandPalette in the same folder.
