## What this file is for
Lines: 1-23
This file defines usePreview, a hook for app preview state. Its header says it is a stub: the real API calls are meant to be written by the consuming client. It sits in the web renderer's hooks folder and gives a preview panel the values it needs: a URL, loading and error state, fullscreen state, a toast, and a notifications list.

It imports React hooks, the OrbitalSchema type from core, and a logger created with the name almadar:ui:preview. PreviewApp describes an app with an id, a name, a status limited to loading, ready or error, an optional schema and a graphView holding a version string.

## Notification and result types
Lines: 25-74
Notification has an id, a type among four literals, a title, a message, a timestamp and optional read, action label, action callback and auto-dismiss fields. NotificationsState bundles the list, a panel-open flag and four functions: closePanel, dismissNotification, markAsRead and clearAll. ErrorToast is just a message.

UsePreviewResult lists the full return surface: URL, loading, error, loadError, app, fullscreen, executing-event flag, toast, current state name, the notifications object, and the functions startPreview, stopPreview, refresh, handleRefresh, handleReset, toggleFullscreen, setErrorToast and dismissErrorToast. UsePreviewOptions has an optional appId.

## State and notifications
Lines: 76-103
The hook declares ten useState values. isLoading starts as the boolean value of the appId, using double negation, so a preview with an id begins in the loading state.

The notifications object is built with useMemo, depending on the list and the panel flag. dismissNotification filters an item out using a functional update. markAsRead maps over the list and uses the spread operator to produce a copy with read set to true for the matching id. Immutable updates like these let React detect change by reference.

## Loading the app
Lines: 105-119
A comment marks it as stub work. When appId changes, the effect clears the app and loading flag if there is no id and returns. Otherwise it logs and sets the preview URL to a path under /api/orbitals using the id, then ends loading. No network call is made and the app state is not set in this branch.

## Actions
Lines: 121-164
startPreview only logs. stopPreview sets loading, clears URL and app inside try, and clears loading in finally. refresh does nothing without a URL; otherwise it strips any query string with split and appends a timestamp query so the iframe reloads. handleRefresh awaits refresh. handleReset clears the errors, the toast, the executing flag and the state name. toggleFullscreen flips the flag with a functional update. dismissErrorToast clears the toast. All are wrapped in useCallback with their dependencies.

```mermaid
stateDiagram-v2
[*] --> Loading : appId given
Loading --> Ready : URL set
Ready --> Ready : refresh
Ready --> Stopped : stopPreview
```

## The return value
Lines: 166-186
The hook returns one object with every state value and function. Other code uses its types, such as Notification and PreviewApp, and the real behavior is supplied elsewhere by whatever client wires the preview.
