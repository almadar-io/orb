<!-- Generated from the Orb site docs (/docs/reference/operators/validate) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Validation

Every operator a .lolo program can call, from the canonical registry the compiler bakes.

Namespaces on this page: `validate/`.

<a id="validate"></a>

## validate/

### `validate/array`

Check if value is an array

```clojure
(validate/array value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |

Returns: `boolean`

**Example**

```clojure
(validate/array [1,2])
```

### `validate/boolean`

Check if value is a boolean

```clojure
(validate/boolean value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |

Returns: `boolean`

**Example**

```clojure
(validate/boolean true)
```

### `validate/check`

Run validation rules by field over a value, return { valid, errors }. The rules are a record of field to a list of rule records: `{ field: [{ rule, args? }] }`

```clojure
(validate/check value rules)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value or object to validate |
| `rules` | `object` | Validation rules by field |

Returns: `any`

**Example**

```clojure
(validate/check {"name":"Ann","email":"ann@example.com","age":20} {"name":[{"rule":"required"},{"rule":"minLength","args":[2]},{"rule":"maxLength","args":[50]}],"email":[{"rule":"required"},{"rule":"email"}],"age":[{"rule":"number"}]})
```

### `validate/creditCard`

Check if value is a valid credit card number (Luhn algorithm)

```clojure
(validate/creditCard value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `string` | Card number to validate |

Returns: `boolean`

**Example**

```clojure
(validate/creditCard "4111111111111111")
```

### `validate/date`

Check if value is a valid date

```clojure
(validate/date value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |

Returns: `boolean`

**Example**

```clojure
(validate/date "2024-01-18")
```

### `validate/email`

Check if value is a valid email format

```clojure
(validate/email value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `string` | Email to validate |

Returns: `boolean`

**Example**

```clojure
(validate/email "ann@example.com")
```

### `validate/equals`

Deep equality check

```clojure
(validate/equals a b)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `a` | `any` | First value |
| `b` | `any` | Second value |

Returns: `boolean`

**Example**

```clojure
(validate/equals "secret" "secret")
```

### `validate/length`

Check if string/array has exact length

```clojure
(validate/length exact)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `exact` | `number` | Required length |

Returns: `boolean`

**Example**

```clojure
(validate/length "ABC123" 6)
```

### `validate/max`

Check if number is <= maximum

```clojure
(validate/max value max)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `number` | Number to check |
| `max` | `number` | Maximum value |

Returns: `boolean`

**Example**

```clojure
(validate/max 50 100)
```

### `validate/maxLength`

Check if string/array has maximum length

```clojure
(validate/maxLength max)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `max` | `number` | Maximum length |

Returns: `boolean`

**Example**

```clojure
(validate/maxLength "Ann" 50)
```

### `validate/min`

Check if number is >= minimum

```clojure
(validate/min value min)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `number` | Number to check |
| `min` | `number` | Minimum value |

Returns: `boolean`

**Example**

```clojure
(validate/min 21 18)
```

### `validate/minLength`

Check if string/array has minimum length

```clojure
(validate/minLength min)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `min` | `number` | Minimum length |

Returns: `boolean`

**Example**

```clojure
(validate/minLength "password123" 8)
```

### `validate/noneOf`

Check if value is not in list of disallowed values

```clojure
(validate/noneOf value options)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |
| `options` | `array` | Disallowed values |

Returns: `boolean`

**Example**

```clojure
(validate/noneOf "alice" ["admin","root","system"])
```

### `validate/number`

Check if value is a number

```clojure
(validate/number value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |

Returns: `boolean`

**Example**

```clojure
(validate/number 42)
```

### `validate/object`

Check if value is an object

```clojure
(validate/object value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |

Returns: `boolean`

**Example**

```clojure
(validate/object {"a":1})
```

### `validate/oneOf`

Check if value is in list of allowed values

```clojure
(validate/oneOf value options)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |
| `options` | `array` | Allowed values |

Returns: `boolean`

**Example**

```clojure
(validate/oneOf "admin" ["admin","user","guest"])
```

### `validate/pattern`

Check if string matches regex pattern

```clojure
(validate/pattern value regex)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `string` | String to check |
| `regex` | `string` | Regex pattern |

Returns: `boolean`

**Example**

```clojure
(validate/pattern "ABC123" "^[A-Z]{3}[0-9]{3}$")
```

### `validate/phone`

Check if value is a valid phone number

```clojure
(validate/phone value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `string` | Phone number to validate |

Returns: `boolean`

**Example**

```clojure
(validate/phone "+15551234567")
```

### `validate/range`

Check if number is within range [min, max]

```clojure
(validate/range value min max)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `number` | Number to check |
| `min` | `number` | Minimum value |
| `max` | `number` | Maximum value |

Returns: `boolean`

**Example**

```clojure
(validate/range 4 1 5)
```

### `validate/required`

Check if value is not null, undefined, or empty string

```clojure
(validate/required value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |

Returns: `boolean`

**Example**

```clojure
(validate/required "Ann")
```

### `validate/string`

Check if value is a string

```clojure
(validate/string value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `any` | Value to check |

Returns: `boolean`

**Example**

```clojure
(validate/string "Ann")
```

### `validate/url`

Check if value is a valid URL format

```clojure
(validate/url value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `string` | URL to validate |

Returns: `boolean`

**Example**

```clojure
(validate/url "https://example.com")
```

### `validate/uuid`

Check if value is a valid UUID

```clojure
(validate/uuid value)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `value` | `string` | UUID to validate |

Returns: `boolean`

**Example**

```clojure
(validate/uuid "550e8400-e29b-41d4-a716-446655440000")
```

### `validate/validate`

Validate an orbital or the composed schema using orb validate.

```clojure
(validate/validate path options)
```

**Parameters**

| Name | Type | Description |
|---|---|---|
| `path` | `string` | Orbital or schema path |
| `options` | `object` | Validation options (variadic) |

Returns: `ValidateResult` · Runs on: `any`

**Example**

```clojure
(validate/validate "composed")
```

---

← [Time and format](../../reference/operators/time-format.md) · [Flow](../../reference/operators/flow.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/operators/validate)
