## What this file is for
Lines: 1-9
This file draws the stat card organism for the iOS shell's SwiftUI renderers: a card with one metric or a grid of several, with a trend indicator, an icon, a sparkline and an optional action button. The tier comment says organisms are List, Form or ScrollView fragments.

StatCardOrganismView is a View struct with props, an onEvent closure and the theme from the environment.

## Computing metrics and trend
Lines: 11-33
The computed property metrics returns an array of tuples with a label and a text. It reads the entity rows and maps each declared metric. A metric with a fixed value is formatted directly. Otherwise it applies an optional filter, comparing a row field to an equals value, then either counts the rows or sums a field with reduce. The result is formatted with AtomKit.formatted. A closure with a guard inside filter returns true for every row when no filter is given. These aggregations run in the renderer from declared props only, and the helpers AtomKit.rows and AtomKit.cell are defined elsewhere.

The computed property trend returns an optional Double. A manual trend prop wins. Otherwise it needs previousValue and currentValue, and a guard with two optional bindings returns nil if either is missing. A previous value of zero gives 100 or 0, and otherwise the percent change is computed.

```mermaid
flowchart LR
A[metrics prop] --> B[Fixed value]
A --> C[Filter rows]
C --> D[Count or sum]
B --> E[formatted text]
D --> E
```

## The body states
Lines: 35-64
tile returns some ViewModifier, built from AtomTileStyle defined later in the file. body reads the error text, the metrics and a label. It chooses among four outputs: an error card with the label and an Error line, a skeleton while loading, a grid of tiles when there is more than one metric, and the single card otherwise. The grid is an AtomGridLayout whose tiles each show an overline label and an h4 value, with the tile modifier applied through the modifier method.

```mermaid
stateDiagram-v2
[*] --> Error
[*] --> Loading
[*] --> Grid
[*] --> Single
```

## The single card
Lines: 66-112
single is a ViewBuilder method taking the label and the stats. It shows the label, the value, and then a trend line or a subtitle. When a trend exists, the direction comes from the trendDirection prop or from the sign of the change, and TrendIndicatorRenderer draws it with the absolute value and an optional inversion. On the right it shows an icon on a muted background and a sparkline when at least two numeric points exist, found with compactMap. An optional action dictionary becomes a ghost button through AtomKit.actionProps.

valueText reads the value prop, taking the first element of an array or the count when the first cannot be shown.

## The tile style and the entry point
Lines: 115-134
AtomTileStyle conforms to the ViewModifier protocol. Its body method receives the content and returns it with padding, a card background, a rounded clip and a border, all from the theme it stores. A modifier is a reusable bundle of view changes.

StatCardRenderer is a ViewBuilder function returning AnyView, so a registry defined elsewhere can store every renderer under one signature.
