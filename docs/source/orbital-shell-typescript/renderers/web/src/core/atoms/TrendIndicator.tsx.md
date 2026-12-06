## What this file is for
Lines: 1-36
TrendIndicator shows whether a number is going up, down or sideways, with an arrow icon and an optional percentage. Two unions are exported: TrendDirection with up, down and flat, and TrendIndicatorSize. TrendIndicatorProps extends the span attributes minus the A11yProps keys, plus A11yProps. Fields: value, an optional direction override, showValue, invert, label and size. The invert flag is for metrics where down is good, such as error rate.

sizeStyles is a Record from size to an object with icon and text class strings, a table of structured values rather than plain strings.

## Pure helpers
Lines: 38-55
resolveDirection returns the override when given. Otherwise a missing or zero value is flat, a positive one is up, and a negative one is down. resolveColor returns the muted color for flat. For the other two it works out whether the direction is good: with invert on, up is bad and down is good. It then returns the success or error class. iconNameMap is a Record from direction to a Lucide icon name.

```mermaid
flowchart LR
A[value] --> B[resolveDirection]
C[direction] --> B
B --> D[resolveColor]
B --> E[iconNameMap]
```

## The component
Lines: 57-113
TrendIndicator is a forwardRef over a span. The comment explains an early return: with no finite number and no direction, it returns null instead of showing a made-up flat arrow. hasValue uses typeof and Number.isFinite, so null, empty strings and NaN do not count as data.

It resolves direction, color, icon and sizes. formattedValue uses Intl.NumberFormat with the percent style, a sign shown for non-zero values and at most two decimals, and divides the value by 100 because percent style multiplies by 100. The locale comes from useFormatLocale.

The aria-label is the caller label, or a translated sentence that combines the direction word and the value, or just the direction word. The span has role status and renders the Icon and, when asked, the formatted text. Dashboards elsewhere in the crate use it beside metrics.
