## What this file is for
Lines: 1-31

VerificationTab shows the pass or fail checklist of the verification registry. The header says checks are shown with their status, with green for pass, red for fail, yellow for warn and grey for pending. The imports are the VerificationCheck and VerificationSummary types from lib, Badge, Typography, Stack, EmptyState and the translation hook. VerificationTabProps has the list of checks and a summary.

STATUS_CONFIG is a Record from a status string to a badge variant, an icon and a label. Escape sequences in the strings write the check and cross characters. Because the record key type is a plain string, a lookup is not checked by the compiler, and the code adds a fallback.

## Component setup
Lines: 33-50

VerificationTab takes the translation function and locale and builds an Intl.DateTimeFormat for time of day in a 24 hour clock. Creating the formatter once per render and reusing it for every row is cheaper than calling toLocaleTimeString on each. If there are no checks, an EmptyState is returned.

sortOrder is a Record giving each status a rank: fail first, then warn, pending and pass. A copy of the checks is sorted with sort and a comparator that subtracts the ranks, using the nullish coalescing operator to give an unknown status the rank four. Copying first with the spread syntax avoids changing the prop array, since sort works in place.

## Summary and checklist
Lines: 52-107

The summary bar shows a passed count Badge always, and badges for failed, warnings and pending only when their counts are above zero, followed by the total. Each is made with the translation function and a count.

The checklist is a scrolling Stack. For each check it picks the config from STATUS_CONFIG, falling back to the pending entry, and draws an icon badge, the label, the optional details in muted text, and the time of the last update formatted from the updatedAt timestamp. displayName is set at the end.

```mermaid
flowchart LR
A[checks] --> B[sort by status]
B --> C[STATUS_CONFIG lookup]
C --> D[Checklist rows]
E[summary] --> F[Summary bar]
```

How the crate uses it: the debug index re-exports it, and RuntimeDebugger shows it in the verify tab with the checks and summary from useDebugData. The tab label changes when any check has failed.
