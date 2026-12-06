## What this file is for
Lines: 1-4
This file is one impl block on RuntimeKernel, kept in its own file for the topic of who is viewing: the session, the locale, the theme, and which rows the viewer may read. It imports the parent module with a glob, so it sees the kernel's private fields. Rust lets a type's methods be spread across several impl blocks and files, which is how the kernel stays readable despite its size.

## Sessions and guards
Lines: 5-109
enter_session records the current thread's session in a map guarded by a lock, and returns a SessionGuard. The guard stores the previous value as outer, so when it drops, the outer session is restored. This is the RAII idea: ownership of a guard value ties cleanup to scope exit, with Drop doing the work. enter_scratch_session names a fresh session from an atomic counter incremented with fetch_add, enters it, and arms the guard to free that session's frames when it drops.

program_wide checks whether a trait is mounted only on a boot endpoint. enter_program_session removes the thread's session so work runs in the program session. seed_asker and thread_asker find who asked for a program-session step, and enter_asker and enter_store_seam return AskerGuard and SeamGuard with the same restore-on-drop shape. thread_session returns an Option of Arc str, where None means the program session. free_session enters the owner's lane before freeing, session_ended and revive_session read and clear an ended-sessions map, and frame_sessions splits frame keys on a separator, sorts and dedups.

```mermaid
flowchart LR
A[enter_session] --> B[SessionGuard]
B -->|drop| C[restore outer]
D[enter_scratch_session] --> B
```

## Clock and dispatch stamp
Lines: 111-133
clock_now matches on an optional configured clock closure, else uses the wall clock helper. begin_dispatch stamps time once per dispatch: if a stamp is already held, a nested call gets a DispatchStamp with no slot and the same time; otherwise it stores the new time and the stamp holds an Arc to the slot to clear it on drop.

## Locale handling
Lines: 135-260
install_messages adds a schema's declared locales and message catalogs into the shared i18n state, using Arc::make_mut, which clones the data only if other owners exist, a copy-on-write idea. set_viewer_locale and enter_locale validate through locale_refusal, which returns an Option of message when the program declares locales and the given one is not among them. The question mark on an Option returns None early for no locale.

set_stateful, set_runs_client_traits and set_seed_writer set flags with atomic stores or a mutex. refusal is the one admission check every host calls: it refuses an undeclared locale, and once stateful, a request carrying circuit state that is not a delegated leg, building an EventResponse with a TransitionRejectionCode. effective_locale chains Options with or_else: dispatch locale, then viewer, then first declared. with_viewer_i18n takes a BindingContextBuilder by value and returns it with locale, messages and catalogs, a builder pattern.

```mermaid
sequenceDiagram
participant H as Host
participant K as RuntimeKernel
H->>K: refusal request
K->>K: locale_refusal
K-->>H: EventResponse or None
```

## Theme and read visibility
Lines: 262-361
set_theme_mode and get_theme_mode store and read the light or dark toggle; the getter defaults to Light, but resolution reads the raw Option so a declared theme suffix is honored. resolved_theme prefers a session theme, then resolves against the first registered schema or a default. current_theme_key_for_trait walks the trait-to-orbital index and applies session, orbital, app, default precedence, returning only the key.

retain_readable_by narrows a mutable vector of rows by the entity's declared read policy, reusing apply_read_access, defined elsewhere. live_item_visible_to uses let else to bail out with true when the entity does not resolve, builds a one-row vector from the payload, filters it and reports whether it survived.

Other kernel files call these methods during dispatch, registration and live broadcast; those callers are defined elsewhere.

```mermaid
flowchart LR
A[live item] --> B[live_item_visible_to]
B --> C[retain_readable_by]
C --> D[apply_read_access]
```
