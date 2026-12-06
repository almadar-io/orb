## What this file is for
Lines: 1-20
This file defines StatCardRenderer, an organism-tier Compose renderer for a statistic card. It can show one value with a trend, or several tiles computed from entity rows. It carries OptIn for the experimental FlowRow API and has the usual props, Modifier and onEvent signature.

## Computing tiles
Lines: 21-40
The rows come from the entity prop through almadarRows, and the metrics array holds objects. Each metric produces a Triple of label, value and format. If the metric has a filter, rows are filtered to those whose field equals the given value. The value is the declared one when present, a row count for the count aggregate, zero when no field is named, or the sum of the field over the rows with a missing number counting as zero. A Triple is a three element tuple.

The label comes from the first tile or from props. The shown value is the first tile formatted with formatFieldValue, or a when on the raw value: for an array its first scalar or its size, for a primitive a formatted number or its text, and zero otherwise. The when uses is checks that smart cast each branch.

```mermaid
flowchart LR
A[entity rows] --> B[filter]
B --> C[count or sum]
C --> D[tile triple]
```

## Trend
Lines: 41-51
A manual trend prop wins. Otherwise, with a previous and a current value, the percent change is computed, with a special case for a previous value of zero that gives 100 for any positive current and zero otherwise. The result type is a nullable Float. The direction defaults from the sign of the trend, and invertTrend flips what counts as positive. The optional action object and its event name, and density tokens, are read last.

```mermaid
stateDiagram-v2
Neutral --> Up : trend above zero
Neutral --> Down : trend below zero
```

## Four views
Lines: 52-114
An if chain picks the output. Loading draws a skeleton. An error draws a panel with the label and error text. More than one tile draws a FlowRow of panels, each with an overline label and a large value. Otherwise a single panel shows the label, the value and a row with a trend glyph, a percentage formatted by java.text.NumberFormat and the text vs last period, or a subtitle when there is no trend. A side column holds an optional icon and a sparkline when there is more than one data point. An optional action becomes a ghost button that sends its event.

The shell resolves this renderer by pattern name. AlmadarPanel, almadarRows and formatFieldValue are defined elsewhere in the package.
