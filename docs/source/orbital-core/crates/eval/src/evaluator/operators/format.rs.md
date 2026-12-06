## What this file is for
Lines: 1-15
This file implements the format operators: number, percent, currency, bytes, list and phone. The header explains the contract: numbers are written the way the JavaScript Intl.NumberFormat would write them for a fixed table of locales and currencies, using the shortest decimal digits of the value, rounded half away from zero and grouped by locale. A locale, a currency or an option outside the tables answers null, never a silent fallback. It sits in the operators module of the eval crate.

The file starts with the usual cfg gated std prelude import and the macros import. invalid is a tiny helper that wraps a message in the crate's error enums, OrbitalError::Eval around EvalError::InvalidArgument.

## Decimal arithmetic on digits
Lines: 16-123
Decimal is a private struct with a vector of digits and an integer point, meaning the value is zero point DIGITS times ten to the point. Storing digits instead of a float is what lets the code round exactly as decimal text.

Decimal::of formats the float in scientific notation with the e format flag, splits at the letter e with split_once, and reads the mantissa digits as bytes minus the ascii zero. The standard library prints the shortest digits that identify the float, which is the same text JavaScript uses. rounded takes self by value, marked mut, so it can edit the vector and return it, which is an example of ownership transfer used in a builder style. It truncates to the kept digits, rounds up if the next digit is five or more, and propagates a carry through nines with a while loop, adding a leading one when every digit was nine. shifted adjusts the point to multiply by a power of ten, which is how percent works.

integer builds the whole part by indexing digits and padding zeros, and fraction builds the fraction, padding with std::iter::repeat_n zeros for small values, truncating to the maximum and trimming trailing zeros down to the minimum.

```mermaid
flowchart LR
A[of] --> B[shifted]
B --> C[rounded]
C --> D[integer]
C --> E[fraction]
```

## Locales, currencies and render
Lines: 124-282
Locale is a public struct holding static string slices for the group separator, decimal mark, minimum group size and minus sign. The lifetime name static means the text lives for the whole program, so the structs can sit in constants. Constants EN, DE, FR, ES, SL, AR and RU encode each convention, including non breaking spaces and the Unicode minus.

LOCALES is a slice of tuples pairing a tag with a reference to a Locale, and locale_of finds a tag with iter and find and returns Option of a static reference. CURRENCIES is a slice of triples: code, symbol and the number of minor digits. Const slices of tuples act as a read only table with no heap allocation.

group inserts separators every three digits and respects min_group, so Spanish and Slovenian skip a separator for four digit numbers. render handles NaN and infinity first, then builds a Decimal from the absolute value, shifts, rounds and assembles sign, grouped integer, decimal mark and fraction with the format macro.

## The number operator
Lines: 283-358
Digits is an enum with three states: Absent, Set holding a usize, and OutOfRange. fraction_digits reads one option key and returns Result of Digits. The pattern value @ (Value::Number(_) | Value::Int(_)) binds the value while matching either numeric variant. A non numeric option is an error, but an out of range number is the OutOfRange state, which later answers null.

FormatNumberOp implements StrictOperator. It reads the optional options object, accepting an object, null or missing, and picks the locale: missing means English, an unknown tag answers null and a non string is an error. The match on the tuple of three Digits values then chooses minimum and maximum fraction digits, including guard arms such as one that returns null when maximum is below minimum. Matching on a tuple with guards makes every combination explicit, and the compiler checks that none is forgotten.

```mermaid
stateDiagram-v2
[*] --> Absent
[*] --> Set
[*] --> OutOfRange
OutOfRange --> [*] : answers null
```

## Percent, currency, bytes, list and phone
Lines: 359-533
FormatPercentOp reads a decimals argument, returns null if it is fractional or outside zero to one hundred, and renders with the point shifted by two, then appends a percent sign. FormatCurrencyOp only supports the English locales, finds the currency in the table, renders with that currency's minor digits and moves the minus sign in front of the symbol using strip_prefix.

to_fixed reproduces the JavaScript toFixed method by formatting with sixty digits and rounding the digit string by hand. js_number prints an integral float without a fraction. FormatBytesOp computes the unit step with libm::log and clamps it with clamp, then shows one decimal below ten and none above. libm gives the same maths on every target.

FormatListOp joins items using joinable_text from the string sibling module, collecting into Result of Vec so the first failure stops the collection, then matches on the item count. FormatPhoneOp keeps only the ASCII digits and groups them for ten or eleven digit US numbers, otherwise three groups, otherwise it returns the original text.

The registry in the parent module, defined elsewhere, exposes these structs as the format operators, and locale_of is public so other code can reuse the table.
