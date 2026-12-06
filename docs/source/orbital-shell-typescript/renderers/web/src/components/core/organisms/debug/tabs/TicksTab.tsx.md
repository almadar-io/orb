## What this file is for
Lines: 1-17

TicksTab is the debugger tab for ticks, the timed transitions in a program. The header says it shows tick execution timing and status. The imports are the TickExecution type from a lib registry, Badge, Typography, Stack and Card from the core module, an EmptyState molecule and the translation hook. TicksTabProps is a private interface with a list of ticks.

## Setup and the empty case
Lines: 19-33

TicksTab gets the translation function and the locale, and builds an Intl.NumberFormat for the locale so that numbers are shown the way the reader expects. It splits the ticks into active and inactive lists with filter. When there are no ticks, it returns an EmptyState. The two filters run before the early return, and they are plain computations, not hooks, so there is no rule about their order.

## Helpers and TickCard
Lines: 35-68

formatTime turns a timestamp in milliseconds into a relative phrase. Zero is never. Otherwise it computes the whole seconds since then by subtracting from Date.now and flooring, and returns just now, seconds ago or minutes ago, each through a translation key with a count formatted by the number format.

TickCard is a component defined inside the body of TicksTab, as an arrow function taking a tick and an active flag. It closes over t, numberFormat and formatTime. Defining a component inside another gives it a new identity on every render, which makes React remount its children each time; here that is harmless because the cards hold no state, but a component defined at module level avoids it.

The card shows a colored dot, the tick name, the trait name, the interval, the run count (with different translation keys for one run and many), the execution time with one decimal place, and the time of the last run. If the tick has a guard name, a Badge shows the guard and a check or cross for whether it passed. Inactive cards are dimmed with an opacity class.

## Layout
Lines: 70-104

The returned div has two groups, each shown only if non-empty: active ticks first, with a translated heading and count, and inactive ticks after. Each group maps the ticks to TickCard elements keyed by the tick id. displayName is set at the end.

How the crate uses it: RuntimeDebugger imports it and shows it in the ticks tab. The badge on that tab counts the ticks whose active flag is true, using the same data from useDebugData.
