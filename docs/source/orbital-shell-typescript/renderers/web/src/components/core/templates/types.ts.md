## What this file is for
Lines: 1-19

This file defines the base props type for all templates. The header says every template must extend TemplateProps to keep data flowing only through the entity, and to stay compatible with a JSON round trip through the flattener pipeline. It says the compiler passes the entity as an array from the data store, and that TemplateProps accepts the same union as the entity display props. A pointer names a doc about templates.

The only import is the EntityRow type from the core package, the canonical row type for entity data.

## The TemplateProps interface
Lines: 15-36

TemplateProps is a generic interface with a type parameter E. The constraint extends an object type with an optional id string, and a default of EntityRow. A constraint limits what types may be given as E, and a default gives the parameter a value when none is written, so a bare TemplateProps means TemplateProps of EntityRow. The comment explains the id is optional so that the canonical EntityRow, whose id is optional, satisfies the constraint.

It has two fields. entity is optional and typed as a union: a single E, a single EntityRow, or a readonly array of either. The long doc comment gives the reasons. A string entity name used to be allowed and was removed when the entity store resolver was dropped, so data now arrives pre-resolved. And the inlet always accepts the canonical EntityRow, because the compiler binds the generic data-store row whatever a template's own read shape E is. A template that reads specific fields narrows entity to E inside its body, which the comment says is a valid narrowing of a union and needs no cast through unknown. The second field is a class name for external styling.

```mermaid
classDiagram
TemplateProps <|-- CounterTemplateProps
TemplateProps <|-- GenericAppTemplateProps
```

How the crate uses it: CounterTemplate and GenericAppTemplate extend this interface, and the templates index re-exports it as a type.
