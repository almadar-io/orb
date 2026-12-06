## What this file is for
Lines: 1-56
This file is the structured logger itself. The header describes three layers of gating. Layer one is a compile-time minimum priority derived from NODE_ENV and LOG_LEVEL, warn in production and debug otherwise, changeable at run time with setLogLevel. Layer two is the ALMADAR_DEBUG environment variable, a namespace allowlist. Layer three is a global read again on each call, which overrides layer two. Per-namespace level overrides sit between layers one and two and can be seeded from ALMADAR_LOG_LEVELS; an exact namespace beats every prefix pattern and the longest prefix wins.

Imports bring types from core, envGet and nodeEnv, the runtime filter and the observer notifier. LogLevel is a union of four string literals. LogData is a union of LogMeta and a function returning LogMeta, a thunk, which is only called after the priority gate passes so a hot path can defer building its payload. Logger is an interface with debug, info, warn, error and call methods. LogFormat is console or json, and LogOutput holds the format, a context, an optional contextOf function and an optional sink.

## Level state
Lines: 57-103
LEVEL_PRIORITY is a Record from level to number. The initial level is read from LOG_LEVEL or chosen by mode, upper-cased and cast to LogLevel with as; an unknown value falls back to DEBUG because the priority lookup is undefined. Module-level mutable state holds the current level, a Map of namespace levels and a Set of known namespaces.

A top-level for of loop parses ALMADAR_LOG_LEVELS: split on commas, trimmed, filtered with Boolean, each entry split at its last equals sign, and a bad entry warned about and skipped. getLogLevel, setLogLevel, setNamespaceLevel, getNamespaceLevel and getNamespaceLevels read and change the state, and the setters notify observers. Passing null removes a namespace override.

```mermaid
flowchart LR
A[LOG_LEVEL] --> D[currentLevel]
B[ALMADAR_LOG_LEVELS] --> E[namespaceLevels]
D --> F[effectiveLevel]
E --> F
```

## Namespace filters and the effective level
Lines: 105-168
ENV_FILTER holds the ALMADAR_DEBUG patterns. matchesPatterns returns true for star or almadar star, true for a colon-star prefix match using startsWith, and true for an exact match. namespaceAllowed first checks the runtime filter: an empty string silences, a non-empty string is matched as patterns; with no override it uses the environment filter, and an empty environment filter allows everything.

effectiveLevel returns an exact override, else loops over the wildcard patterns keeping the longest matching prefix, else the current level. getEffectiveLevel exposes it, getKnownNamespaces returns the sorted set, and isLogLevelEnabled checks the priority and, for DEBUG and INFO only, the namespace filter. Warnings and errors always pass the namespace filter.

## Data and output format
Lines: 170-243
resolveData calls a thunk when the data is a function, and attachCorrelation adds a cid key with spread. The output starts in the console format unless ALMADAR_LOG_FORMAT is json. configureLogOutput replaces the output object with conditional spreads for the optional members, and getLogOutput reads it.

SEVERITY maps levels to Cloud Logging severities, turning WARN into WARNING. isMetaList is a type guard. toJson converts a LogMetaValue to JSON: primitives pass through, dates become ISO strings, errors become an object with name, message and stack, lists are mapped, and objects go through metaToJson, so the two functions call each other recursively. emitJson builds a StructuredLogEntry with severity, time, namespace, message, the context, optional data and an optional call record, writes one JSON line with console.log and hands it to the sink. emit writes the console lines through a switch on the level.

## createLogger
Lines: 245-277
createLogger registers the namespace and returns an object of closures that share the namespace and its prefix. allowed combines the priority and namespace checks. dispatch returns early when not allowed, resolves the payload and either emits JSON or a console line. call builds a message from the record's kind, service and operation; in JSON format a call record always passes the filters as telemetry, as INFO or WARN by its ok flag, while in console format it needs INFO to be allowed.

```mermaid
sequenceDiagram
Caller->>Logger: debug message data
Logger->>Logger: allowed level
Logger->>Logger: resolveData thunk
Logger->>Console: emit line or json
```

## Correlation ids and timeCall
Lines: 279-295
generateCorrelationId returns evt, the time and a module-level counter. timeCall is a generic async function: it records the start with performance.now, awaits the function, and logs a call record with duration and ok true; on a thrown error it logs ok false with the message and rethrows, so the caller still sees the failure.

The kernel's EventBus and frame applier create loggers with createLogger, and the other logger files supply the override filter, observers and persistence this file reads.
