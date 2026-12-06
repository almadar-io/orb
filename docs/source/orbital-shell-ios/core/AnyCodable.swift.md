## What this file is for
Lines: 1-10
AnyCodable is a small Swift type that holds any JSON value. The iOS shell receives data from the Orbital kernel as JSON whose shape is not known at compile time: entity fields, event payloads, pattern properties. Swift's Codable system normally needs a concrete type for each shape, so this file supplies one type that can stand for all of them.

It is declared as an enum, which in Swift is a sum type: a value is exactly one of its cases, and a case can carry data, called an associated value. The cases are string, int, double, bool, array of AnyCodable, dict from String to AnyCodable, and null. The array and dict cases make the type recursive, which Swift allows for an enum in an array or dictionary because those store their elements on the heap. The enum conforms to Codable, meaning it can be both encoded and decoded, and to Equatable, so two values compare with the equals operator. Swift synthesizes Equatable automatically because every associated value is itself Equatable.

```mermaid
classDiagram
AnyCodable <|-- string
AnyCodable <|-- int
AnyCodable <|-- double
AnyCodable <|-- bool
AnyCodable <|-- array
AnyCodable <|-- 2 more cases
```

## Decoding and encoding
Lines: 12-44
init(from decoder:) is the decoding initializer and is marked throws, Swift's way of saying a function can fail with an error. It asks the decoder for a single value container, then tries each type in turn with try?, which turns a thrown error into nil. The first successful decode wins: bool, then int, then double, then string, then an array of AnyCodable, then a dictionary, then nil. The order matters, because JSON numbers such as 1 would also decode as Double, so int is tried first. If nothing fits, it throws DecodingError.dataCorruptedError.

encode(to:) uses a switch over self. A switch on an enum must cover every case, and the compiler checks this exhaustiveness. Each arm binds the associated value with let and encodes it into a single value container; the null case calls encodeNil.

```mermaid
sequenceDiagram
participant D as Decoder
participant A as AnyCodable
D->>A: init from decoder
A->>D: try Bool
A->>D: try Int
A->>D: try Double or String
A->>D: try array or dict or nil
```

## Typed accessors and subscripts
Lines: 46-89
Computed properties such as stringValue, intValue, doubleValue, boolValue, arrayValue and dictValue return an optional. Each uses if case let, a pattern match that tests one enum case and binds its value. If the case does not match, the property returns nil. Some accessors convert: intValue accepts a double, truncating it, or a string that parses; doubleValue accepts an int or a string; boolValue accepts a string through Bool initializer. These conversions are choices of this file, so callers get lenient reading.

Two subscripts let callers write value["key"] or value[2]. The key subscript uses optional chaining on dictValue. The index subscript uses guard let to return nil early when the value is not an array or the index is out of range, which avoids a crash that normal array indexing would cause.

## Literals and safe indexing
Lines: 91-104
An extension adds conformances to the ExpressibleBy literal protocols for string, integer, float, boolean, array and dictionary. This lets code write an AnyCodable directly as a literal, such as a dictionary of strings to mixed values, and Swift builds the right case. The array literal initializer takes a variadic parameter, written with three dots. The dictionary one builds a Dictionary with uniqueKeysWithValues, which traps if two keys are equal.

The last extension is on Collection and adds a subscript labelled safe. It returns the element at an index only when the collection's indices contain it, otherwise nil. Because it extends the protocol, every array, string and slice gets it.

## How the shell uses it
Lines: 104-104
Other files of the iOS shell, not shown here, use AnyCodable to hold decoded kernel snapshots and pattern properties. This file has no dependency except Foundation.
