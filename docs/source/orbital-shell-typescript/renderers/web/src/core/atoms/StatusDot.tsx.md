## What this file is for
Lines: 1-25
StatusDot is a small colored circle that shows a status such as online or critical. It has a role of status and a text label for assistive technology. Two unions, StatusDotStatus with six values and StatusDotSize with three, are exported. StatusDotProps extends the span attributes minus the A11yProps keys, plus A11yProps, and adds status, pulse, size and label.

## Tables
Lines: 27-49
Three Records map each status to a background class, each status to a ring color class used for the pulse, and each size to a width and height. Several statuses share a color, for example away and warning both use the warning background, and busy and critical both use the error one.

## The component
Lines: 51-78
StatusDot is a forwardRef over a span, with defaults offline, no pulse and medium size. It reads the translate function. The class list starts with an inline rounded block, adds the status and size classes, and, when pulse is on, adds an array of classes. cn accepts nested arrays and flattens them. The role is status, and the aria-label is the label prop, or a translation looked up with a template string built from the status, such as statusDot dot online. The remaining props are spread last. The span has no children, since the color and label carry all meaning.

```mermaid
flowchart LR
A[status] --> B[statusColors]
A --> C[pulseRingColors]
D[size] --> E[sizeStyles]
B --> F[span]
C --> F
E --> F
```

Lists and cards elsewhere in the crate place this dot beside names to show presence.
