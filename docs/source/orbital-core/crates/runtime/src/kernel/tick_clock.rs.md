## What this file is for
Lines: 1-35
This file holds the one computation that decides which declared ticks are due on a host frame. It mirrors the TypeScript TickScheduler that the web hook drives. There is one accumulator pass per host frame. An interval tick fires at most once per pass: missed beats are dropped, the phase remainder is kept, so there is never a catch-up burst. An interval of zero or the word frame fires on every pass. A cron tick is checked at most once a second and fires at most once per matching calendar minute. Pause and resume stop the clock and reset every tick's timestamp, so the paused span is never counted.

The module is pure: time comes in as now_ms, and calendar time as a closure. Every host loop differences its own monotonic clock and calls it; the module never touches the kernel. CRON_CHECK_INTERVAL_MS is a constant of 1000. Calendar is a small Copy struct with the minute, hour, day, month, weekday and a minute_key unique per calendar minute, which dedups a match across the seconds of that minute.

## Calendar and the schedule types
Lines: 37-90
Calendar::local_now reads the host clock, shifts it by the local zone offset in minutes, and builds a chrono DateTime. expect states the host clock always answers a representable instant. The minute_key packs year, month, day, hour and minute into one i64 by multiplying by powers of ten, widening each u32 with i64::from.

Schedule is an enum with three variants that carry different data: EveryPass, Interval with the interval and accumulated milliseconds, and Cron with parsed fields in a Box, an accumulator, and the last fired minute key. Boxing the cron fields keeps the enum small. Entry holds the orbital, trait and tick names, the schedule, the last timestamp as an Option, and the while_visible flag. TickClock holds a vector of entries, a paused flag and a set of off-screen traits.

```mermaid
classDiagram
TickClock --> Entry : entries
Entry --> Schedule : schedule
Schedule <|-- EveryPass
Schedule <|-- Interval
Schedule <|-- Cron
```

## Building a clock
Lines: 92-163
from_schema, from_orbitals and from_programs all forward to from_orbital_iter, which is generic over any iterator of Orbital references through the impl Iterator type with a lifetime a. For each inline trait, it walks the declared ticks, skips deadline ticks, and registers each trait and tick name once, using a BTreeSet insert whose boolean result says whether it was new. A string interval is parsed as cron; otherwise interval_ms decides EveryPass for none or zero, or Interval. A match on a tuple of two Options expresses the choice. A trait name declared by two orbitals is registered once, because the kernel keys trait definitions by name.

extend adds the entries of a lazily loaded program, again once per pair.

## Host reports and control
Lines: 165-211
set_on_screen records whether a trait's output is visible. A tick marked while_visible keeps its schedule while off screen, but its fires are dropped. orbital_of finds the orbital declaring a tick. len, is_empty and is_paused are simple getters; the pair of len and is_empty follows a Rust convention.

pause sets a flag. resume clears each entry's timestamp so the next pass only captures it, and keeps the accumulated phase. Calling resume without a pause does nothing, so phase is not reset.

## Computing due ticks
Lines: 213-291
due calls due_among with no mounted filter. due_among takes a mutable closure impl FnMut returning a Calendar, so the calendar is read lazily, only when a cron check happens. If the clock is paused it returns an empty vector. For each entry, an unmounted trait clears its timestamp and is skipped.

The match on a mutable borrow of the schedule decides whether to fire. An interval entry swaps in the new timestamp with Option::replace. The first pass returns None and so only captures the time. Later passes add the elapsed time with saturating_sub, and when the accumulator reaches the interval, a modulo keeps the remainder. A cron entry accumulates until a second has passed, reads the calendar, and fires if the minute differs from the last fired one and cron_matches agrees. The final test drops fires for while_visible ticks of off-screen traits.

```mermaid
stateDiagram-v2
[*] --> Captured : first pass
Captured --> Accumulating : next pass
Accumulating --> Fired : interval reached
Fired --> Accumulating : remainder kept
```

## Tests
Lines: 293-559
The tests build schemas from JSON with a ticks field. Helpers cal, names and clock keep each test short. They check an interval tick fires once per elapsed interval, an overloaded pass fires once and keeps the remainder, frame and zero interval ticks fire on every pass, duration strings like 2s work, pause and resume never count the paused span, and cron ticks check once a second and fire once per matching minute, with a counter proving the calendar closure was not read when throttled. Visible ticks off screen drop their fires and keep their phase, a plain tick fires anyway, a tick never reported counts as on screen, a duplicate trait is registered once, and from_orbitals registers only the given orbitals. Host frame loops in other shells and the kernel's tick code use TickClock.
