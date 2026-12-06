## What this file is for
Lines: 1-15

This file holds the shared types for the entity-display organisms. The header says that all of them extend a common props contract so that their props look the same, and names one exception: Form keeps local form data state to track field input.

The imports are the EntityRow and FieldValue types from the core package and UiError from a core module of the renderer. The line export type with UiError in braces re-exports that type from here, so organism files can take UiError from this file with a short relative path.

## Event names and payloads
Lines: 16-52

EntityDisplayEvents is an object of string constants for the event names SORT, PAGINATE, SEARCH, FILTER, CLEAR_FILTERS, SELECT and DESELECT. The as const suffix makes the compiler treat each value as its literal string and the whole object as read-only, instead of widening them to plain strings.

Five interfaces describe event payloads. SortPayload has a field and a direction of asc or desc. PaginatePayload has a page and an optional page size. SearchPayload holds the query. FilterPayload has a field, an operator and a value typed as the core FieldValue. SelectPayload has a list of ids that are strings or numbers. These are plain data shapes that a trait can match when it handles the event.

## The base props
Lines: 54-102

DisplayStateProps is the base interface that every display organism extends. The doc comment says it carries no entity data and no generic parameter; components that show entities add their own entity field using the core EntityRow type.

It has a class name, an isLoading flag and an error that is a UiError or null. The next group is display hints, which the doc says are set by the trait through render-ui and never written by the organism: the sort field and direction, the search value, a one-based page number, a page size, a total count, active filters and the selected ids. The selected ids use readonly on the array, so a component may not change the array it was given.

The comment on activeFilters records a decision: the value type is limited to string, number or boolean instead of the full FieldValue, because a self-referential type could not be turned into a map knob by the pattern-sync scanner and always fell back to json. It says this drops dates, arrays and nested filter values, flags that for the coordinator, and says how to revert.

```mermaid
classDiagram
DisplayStateProps <|-- StatCardProps
DisplayStateProps <|-- MediaGalleryProps
DisplayStateProps <|-- DashboardGridProps
```

How the crate uses it: the organisms index re-exports DisplayStateProps, EntityDisplayEvents and the payload types. StatCard, MediaGallery and DashboardGrid, among others, extend DisplayStateProps.
