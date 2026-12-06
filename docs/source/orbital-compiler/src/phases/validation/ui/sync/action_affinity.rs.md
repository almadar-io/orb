## What this file is for
Lines: 1-27
This file holds the action to component affinity rules of the Closed Circuit pattern, synced from a TypeScript file. It says which actions are valid on which UI components and which should never appear there. For example a table view may offer VIEW and EDIT, but never SAVE.

ActionAffinity is a struct with two public HashSets of static string slices, valid and invalid. It derives Debug and Clone. The private constructor new takes two slices of static strings and builds each set with iter, copied and collect. copied turns an iterator of references into an iterator of values, which is allowed for Copy types such as string slices.

## The matrix
Lines: 28-264
ACTION_AFFINITY is a static LazyLock of a HashMap from component name to ActionAffinity. The closure runs once on first use. It makes a mutable map and inserts one entry per component, grouped by comments: display components, headers, forms, detail panels, containers like modals and drawers, navigation, filters, pagination, confirmation, empty and loading states, stats and game components. Empty valid lists, as for loading-state, say that no action belongs on the component.

```mermaid
classDiagram
class ACTION_AFFINITY
class ActionAffinity
ACTION_AFFINITY --> ActionAffinity : one per component
ActionAffinity : valid
ActionAffinity : invalid
```

## Sets of related names
Lines: 265-293
FORM_PATTERNS lists form, form-section and form-actions. FORM_ACTIONS lists SAVE, CANCEL, SUBMIT, RESET, FIELD_CHANGE and FIELD_BLUR. LIST_ACTIONS lists SELECT, SELECT_ALL, PAGE, SORT and FILTER. They are built the same way as the matrix.

## Lookup functions
Lines: 294-334
is_action_invalid_for_component reads the matrix with get and an if-let and returns false for an unknown component. get_valid_actions_for_component and get_invalid_actions_for_component return a Vec of the names, empty for an unknown component, so the caller never gets an error for a component with no rule. is_form_pattern, is_form_action and is_list_action test set membership.

## Tests and use
Lines: 335-361
The tests check that SAVE is invalid on table-view, that VIEW is not, that DELETE is invalid on a form, that the table view's valid actions include VIEW, EDIT and DELETE, and which patterns are form patterns. The sync module re-exports every public item here, and the render-ui validation checks use them to warn about an action put on a component that should not have it.
