## What this file is for
Lines: 1-85
This file defines the browser tab effect family as the kernel sees it. The module comment names three groups of types: the closed set of tab operations a program writes, TabOp; the raw asks the kernel makes of a browser host, TabAsk and TabCommand; and how a host fails, TabFailure. The rule stated there is that the kernel validates every request and shapes every result, while a host only opens, closes and lists tabs and runs raw commands in a page, and holds no decision.

TabOp is a Copy enum with eleven variants such as List, Open, Navigate, Query, Watch, Apply and Capture. It derives Hash and Eq as well as the serde traits, so it can key a map. The cfg_attr attribute adds ts_rs support for the ts-export feature only. The associated constant ALL is an array whose length, 11, is part of its type, so adding a variant without updating it breaks compilation of that array length only if the count changes, which is a cheap guard.

name returns the program spelling of each op, like browser/tab-list. from_name searches ALL with into_iter and find, which is how the parser in the effect_types module recognizes a tab effect. request_keys returns a static slice of the keys that op's request object may carry, with a match per variant, and the comment says other keys are refused. is_tab_effect is a one-line check built on from_name.

```mermaid
flowchart LR
A[Program text] --> B[from_name]
B --> C[TabOp]
C --> D[request_keys]
C --> E[name]
```

## Request value types
Lines: 87-178
TabField describes how one field of a page element is read: a name, an optional selector for a descendant, an optional attribute, a resolve flag to make a URL absolute, an optional template that composes a value from other fields, and a required flag. The two booleans use the serde attribute skip_serializing_if with std::ops::Not::not, which is the function for the not operator: a false value is skipped on write. That is a neat way to use an existing function as a predicate.

TabStyle is a property and value pair. TabApply carries an element id, a list of styles and an optional label. The doc says applying replaces the element's previous treatment and that neither styles nor a label restores it. TabAction is Click, Focus or Type with an ALL array and as_str. TabImageFormat is Png or Jpeg, with as_str and data_url_prefix that returns the data URL start for each.

## Commands and asks sent to the host
Lines: 180-272
TabCommand is an enum tagged by a kind field. Its variants Query, Watch, Unwatch, Apply, ApplyMany and Act each carry what the content script needs. A variant may have named fields, as Query does, or hold one struct, as Apply does with a TabApply. Some variants carry their own serde rename_all attribute, because the container attribute applies to the variant names and a variant needs its own to rename its fields.

TabDelivery names the orbital, trait and event that a watched element is delivered to. The trait field is renamed from trait_name, because trait is a Rust keyword.

TabAsk is the raw ask of the browser host, and again an enum tagged by kind. List and Open and Close are simple, Command wraps a TabCommand for one tab, AwaitReady waits for a page script up to a timeout, Watch keeps a watch across tabs and delivers matching elements, Unwatch drops it, and Capture takes an image. In Watch, the field match_pattern is renamed to match on the wire, again because match is a keyword. The doc comments describe each reply shape, so the host contract is in the type.

```mermaid
classDiagram
TabAsk --> TabCommand : Command
TabAsk --> TabDelivery : Watch
TabCommand --> TabApply : Apply
TabCommand --> TabField : fields
TabAsk --> TabImageFormat : Capture
```

## Failures and match patterns
Lines: 274-340
TabFailureKind is a kebab-case enum with five reasons: Unavailable, NotReady, NotFound, Invalid and Failed. as_str gives the same spelling. TabFailure holds a kind and a message, and its new constructor takes impl Into of String, so callers can pass a string slice or a String. This is generic argument conversion with a trait bound.

is_match_pattern checks a Chrome match pattern. It accepts the all_urls text, then splits on the scheme separator with a let-else, allows only a fixed set of schemes through the matches macro, finds the first slash, and tests the host in three allowed forms: a star, a star-dot domain, or a plain domain with no star. A file URL may also have an empty host.

## Tests and use
Lines: 342-441
The tests check that every op round-trips through its name and rejects other names, including browser/page-facts, which belongs to another effect. They check good and bad match patterns, and that asks serialize to the exact JSON shape the hosts read. These tests use serde_json::json and compare to the expected object, including a command ask with an apply, a watch ask with deliver and a capture ask whose missing quality leaves no key. A control checks a failure serializes with its kebab-case kind.

The parser in effect_types uses TabOp::from_name and the Effect enum holds a TabOp. A sibling file, tab_call, is defined elsewhere and is the next in this folder. Browser hosts read the serialized TabAsk values, whose code is not shown here.
