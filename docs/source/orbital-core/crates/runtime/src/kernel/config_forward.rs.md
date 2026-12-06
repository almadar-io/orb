## What this file is for
Lines: 1-36

This file builds the config root that a trait's at-config bindings read, from the trait's declared config defaults, and resolves forwards, where one knob's default is another knob's binding. It is part of the kernel module and starts with use super::star.

config_defaults_value is generic over T with the bound std::borrow::Borrow of TraitDefinition. That lets one function accept a map holding TraitDefinition values, or Arc of TraitDefinition, since both borrow as the plain type. It copies each field's default into a ValueMap with sexpr_to_value, leaves fields with no default out, and then resolves forwards.

trait_config_defaults on RuntimeKernel caches the built value in registry.config_defaults, looking it up under a read lock and inserting under a write lock.

## Binding the viewer
Lines: 38-66

bind_user_forwards handles a config value that is exactly an at-user path. It uses let-else to return early if the config is not an object, checks quickly whether any value starts with the at-user prefix, and then walks values mutably. A path is accepted only when every dot-separated segment is non-empty ASCII alphanumeric or an underscore. The viewer field is read with get_path; a string, number, int, bytes or bool is copied, anything else becomes an empty string, so the sigil never leaks into a render. The pattern read at a nested or-pattern binds the matched value while checking its variant.

## Wrapper forwards
Lines: 68-153

A peer trait inlined from a wrapper can have a config default that is a forward such as at-config.buttonLabel, naming a knob on the host trait. The long comment explains why the live config root must be chained: without it the render would paint the literal token.

resolve_config_forwards collects pairs of field and forward key with filter_map, then for each pair resolves the key and exposes it under its own name with entry and or_insert_with so a same-named local knob is not clobbered, and collapses the forwarding field. forward_key returns the single-segment key, and None for nested paths like at-config.x.y.

resolve_forward_key searches the traits in sorted name order, which makes the result deterministic. It prefers a concrete default and otherwise chains to the next forward through recursion, with a visited HashSet guarding against cycles.

```mermaid
flowchart LR
A[config defaults value] --> B[resolve config forwards]
B --> C[forward key]
B --> D[resolve forward key]
D --> D
```

## How the crate uses it
Lines: 153-153

cascade.rs listener_config calls config_defaults_value and bind_user_forwards to build the config a listener guard reads, and the kernel's render path uses trait_config_defaults. TraitDefinition, ValueMap and sexpr_to_value are defined elsewhere.
