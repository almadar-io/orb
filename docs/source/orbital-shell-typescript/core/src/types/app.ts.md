## What this file is for
Lines: 1-25
This file holds app-level types: GitHub link metadata, app summaries and stats, save options and results, and validation documents. It sits in the types folder of the TypeScript shell's core package. It imports CategorizedRemovals from the changeset module and DomainContext from the domain module, both as types.

GitHubLink is an interface that records a repo URL, owner, repo, default branch and connection time. Its optional schemaFile names the schema file, defaulting to schema.orb according to the inline comment. The header comment says it is stored in Firestore.

## Stats and summaries
Lines: 27-60
StatsView counts states, events, pages, entities and transitions. AppSummary is the row shown in a list: id, name, optional description, timestamps, a stats value, an optional domain with category and sub-domain, an optional DomainContext, a hasValidationErrors flag and an optional GitHubLink. The comment says the domain context has the same shape as the one on OrbitalSchema. Interfaces nest by naming other interfaces as member types.

## Saving
Lines: 62-86
SaveOptions holds optional flags: confirmRemovals, snapshotReason, skipProtection and expectedVersion. Its source field is a union of requirements-agent, builder-agent and manual. SaveResult has a success flag and optional requiresConfirmation, removals typed CategorizedRemovals, error and snapshotId. The optional fields let one result type describe a plain success, a request for confirmation and a failure.

```mermaid
flowchart LR
A[SaveOptions] --> B[Save a schema]
B --> C[SaveResult]
C --> D[CategorizedRemovals]
```

## Validation types
Lines: 88-141
LLMErrorContext carries context for issues that came from model output: a preview of the raw value, expected and actual types, a source with an agent union of requirements, builder and view-planner, an operation and an optional prompt hash, and token usage. ValidationIssue has a code, message, a path of strings and numbers, a severity union of error, warning and info, an optional suggestion and an optional llmContext.

ValidationResults and ValidationDocument both hold errors and warnings arrays plus a validatedAt time. They have the same fields, and the comment says the document is the one stored in a subcollection.

```mermaid
classDiagram
ValidationResults --> ValidationIssue : errors
ValidationDocument --> ValidationIssue : warnings
ValidationIssue --> LLMErrorContext : llmContext
```

## How the crate uses it
Lines: 141-141
The builder and the list views read these types. The comments say LLMErrorContext mirrors shapes in a validation package and the builder's fix-prompt pipeline, and both are defined elsewhere.
