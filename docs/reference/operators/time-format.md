<!-- Generated from the Orb site docs (/docs/reference/operators/time-format) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Time and formatting

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `format/`, `time/`.

<a id="format"></a>

## format/

### `format/bytes`

Format bytes as human-readable size

```clojure
(format/bytes n)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `n` | `number` | Bytes |

Returns: `string`

**Example**

```clojure
(format/bytes 2500000) // => "2.4 MB"
```

### `format/creditCard`

Format credit card with masked digits

```clojure
(format/creditCard str)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `str` | `string` | Card number |

Returns: `string`

**Example**

```clojure
(format/creditCard "4111111111111234") // => "•••• •••• •••• 1234"
```

### `format/currency`

Format as currency

```clojure
(format/currency n currency locale)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `n` | `number` | Amount |
| `currency` | `string` | Currency code (USD, EUR, etc.) |
| `locale` | `string` | Locale |

Returns: `string`

**Example**

```clojure
(format/currency 1234.56 "USD") // => "$1,234.56"
```

### `format/list`

Format array as natural language list

```clojure
(format/list arr style)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `arr` | `array` | Array of strings |
| `style` | `string` | "and" or "or" |

Returns: `string`

**Example**

```clojure
(format/list (Alice "Bob" "Charlie") "and") // => "Alice, Bob, and Charlie"
```

### `format/number`

Format number with locale-aware separators

```clojure
(format/number n opts)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `n` | `number` | Number to format |
| `opts` | `object` | Format options (decimals, locale) |

Returns: `string`

**Example**

```clojure
(format/number 1234567.89) // => "1,234,567.89"
```

### `format/ordinal`

Format number as ordinal (1st, 2nd, 3rd)

```clojure
(format/ordinal n)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `n` | `number` | Number |

Returns: `string`

**Example**

```clojure
(format/ordinal 42) // => "42nd"
```

### `format/percent`

Format as percentage

```clojure
(format/percent n decimals)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `n` | `number` | Number (0.5 = 50%) |
| `decimals` | `number` | Decimal places |

Returns: `string`

**Example**

```clojure
(format/percent 0.856 1) // => "85.6%"
```

### `format/phone`

Format phone number

```clojure
(format/phone str format)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `str` | `string` | Phone number digits |
| `format` | `string` | Format pattern |

Returns: `string`

**Example**

```clojure
(format/phone "5551234567") // => "(555) 123-4567"
```

### `format/plural`

Format count with singular/plural word

```clojure
(format/plural n singular plural)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `n` | `number` | Count |
| `singular` | `string` | Singular form |
| `plural` | `string` | Plural form |

Returns: `string`

**Example**

```clojure
(format/plural 5 "item" "items") // => "5 items"
```

<a id="time"></a>

## time/

### `time/add`

Add time to timestamp (calendar units in UTC)

```clojure
(time/add date amount unit)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |
| `amount` | `number` | Amount to add |
| `unit` | `string` | Time unit (year/month/week/day/hour/minute/second/ms) |

Returns: `number`

**Example**

```clojure
(time/add (time/now) 7 "day")
```

### `time/day`

Get day of month from timestamp (UTC, 1-31)

```clojure
(time/day date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `number`

**Example**

```clojure
(time/day 1700000000000) // => 14
```

### `time/diff`

Difference between timestamps

```clojure
(time/diff a b unit)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First timestamp |
| `b` | `number` | Second timestamp |
| `unit` | `string` | Result unit |

Returns: `number`

**Example**

```clojure
(time/diff 1700000000000 ["time/now"] "year")
```

### `time/duration`

Format milliseconds as duration ("2h 30m")

```clojure
(time/duration ms)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `ms` | `number` | Duration in milliseconds |

Returns: `string`

**Example**

```clojure
(time/duration 9000000) // => "2h 30m"
```

### `time/endOf`

Get end of time period (UTC)

```clojure
(time/endOf date unit)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |
| `unit` | `string` | Time unit |

Returns: `number`

**Example**

```clojure
(time/endOf (time/now) "month")
```

### `time/format`

Format timestamp to string, in UTC

```clojure
(time/format date format)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |
| `format` | `string` | Format pattern |

Returns: `string`

**Example**

```clojure
(time/format 1700000000000 "MMM DD, YYYY")
```

### `time/hour`

Get hour from timestamp (UTC, 0-23)

```clojure
(time/hour date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `number`

**Example**

```clojure
(time/hour 1700000000000)
```

### `time/isAfter`

Check if a is after b

```clojure
(time/isAfter a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First timestamp |
| `b` | `number` | Second timestamp |

Returns: `boolean`

**Example**

```clojure
(time/isAfter ["time/now"] 1700000000000)
```

### `time/isBefore`

Check if a is before b

```clojure
(time/isBefore a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First timestamp |
| `b` | `number` | Second timestamp |

Returns: `boolean`

**Example**

```clojure
(time/isBefore 1700000000000 1700086400000)
```

### `time/isBetween`

Check if date is between start and end

```clojure
(time/isBetween date start end)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp to check |
| `start` | `number` | Range start |
| `end` | `number` | Range end |

Returns: `boolean`

**Example**

```clojure
(time/isBetween ["time/now"] 1700000000000 2000000000000)
```

### `time/isFuture`

Check if timestamp is in the future

```clojure
(time/isFuture date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `boolean`

**Example**

```clojure
(time/isFuture 2000000000000)
```

### `time/isPast`

Check if timestamp is in the past

```clojure
(time/isPast date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `boolean`

**Example**

```clojure
(time/isPast 1700000000000)
```

### `time/isSame`

Check if timestamps are same (optionally by unit, compared in UTC)

```clojure
(time/isSame a b unit)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `number` | First timestamp |
| `b` | `number` | Second timestamp |
| `unit` | `string` | Comparison unit |

Returns: `boolean`

**Example**

```clojure
(time/isSame 1700000000000 1700001000000 "day")
```

### `time/isToday`

Check if timestamp falls on today's UTC date

```clojure
(time/isToday date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `boolean`

**Example**

```clojure
(time/isToday ["time/now"])
```

### `time/minute`

Get minute from timestamp (UTC, 0-59)

```clojure
(time/minute date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `number`

**Example**

```clojure
(time/minute 1700000000000)
```

### `time/month`

Get month from timestamp (UTC, 1-12)

```clojure
(time/month date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `number`

**Example**

```clojure
(time/month 1700000000000) // => 11
```

### `time/now`

Current timestamp

```clojure
(time/now)
```

Returns: `number`

**Example**

```clojure
(time/now) // => 1705593600000
```

### `time/parse`

Parse string to timestamp

```clojure
(time/parse str format)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `str` | `string` | Date string |
| `format` | `string` | Format pattern |

Returns: `number`

**Example**

```clojure
(time/parse "2024-01-18" "YYYY-MM-DD")
```

### `time/relative`

Format as relative time ("2 hours ago", "in 3 days")

```clojure
(time/relative date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `string`

**Example**

```clojure
(time/relative 1700000000000) // => "2 hours ago"
```

### `time/second`

Get second from timestamp (UTC, 0-59)

```clojure
(time/second date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `number`

**Example**

```clojure
(time/second 1700000000000)
```

### `time/startOf`

Get start of time period (UTC)

```clojure
(time/startOf date unit)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |
| `unit` | `string` | Time unit (year/month/week/day/hour/minute) |

Returns: `number`

**Example**

```clojure
(time/startOf (time/now) "month")
```

### `time/subtract`

Subtract time from timestamp (calendar units in UTC)

```clojure
(time/subtract date amount unit)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |
| `amount` | `number` | Amount to subtract |
| `unit` | `string` | Time unit |

Returns: `number`

**Example**

```clojure
(time/subtract (time/now) 1 "hour")
```

### `time/today`

Today at midnight UTC (the host timezone is never read)

```clojure
(time/today)
```

Returns: `number`

**Example**

```clojure
(time/today)
```

### `time/weekday`

Get day of week (UTC, 0=Sunday, 6=Saturday)

```clojure
(time/weekday date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `number`

**Example**

```clojure
(time/weekday 1700000000000) // => 2 (Tuesday)
```

### `time/year`

Get year from timestamp (UTC)

```clojure
(time/year date)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `date` | `number` | Timestamp |

Returns: `number`

**Example**

```clojure
(time/year 1700000000000) // => 2023
```

---

← [Data](../../reference/operators/data.md) · [Validation](../../reference/operators/validate.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/time-format)
