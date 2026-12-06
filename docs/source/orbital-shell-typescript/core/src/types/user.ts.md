## What this file is for
Lines: 1-62
This file defines the authenticated user context, what the @user binding resolves against. The header says both execution paths share it: the interpreter resolves @user.id through its evaluation context and the compiled shell emits user?.id against the same UserContext type. The behavior library reads id for ownership scoping and role for capability gating, and providers that name the subject uid must be normalized at the boundary.

The Viewer and Claim types are generated from the Rust kernel and arrive through generated/kernel-wire.js; the file re-exports them with export type. ViewerAuthority is a union of five strings describing what the host's auth provider has resolved: pending, anonymous, authenticated, failed and unavailable. UserContext is built from Omit of Viewer without its claims key, intersected with an index signature of FieldValue. Omit removes a key from a type, and an intersection combines two object types, so a user is the viewer's named fields plus any extra claim as a flat key.

ClaimSchema and ViewerSchema are the Zod twins, annotated z.ZodType of the generated types so the compiler checks them against Rust. ANONYMOUS_USER is a real object with id anonymous, role anonymous and no permissions. The comment gives the reason: a role check then evaluates to a definite false instead of comparing against undefined.

## Raw claims and normalization
Lines: 63-126
RawUserClaims is the provider-shaped input, with optional id and uid, email, name, displayName, role and permissions, plus an index signature for other claims. RawUserClaimsSchema validates it and uses catchall to accept extra keys of FieldValue. Two constant arrays name claim keys that stay absent when null and keys that are derived instead of copied.

normalizeUserContext turns provider claims into a UserContext. It returns undefined for absent claims or a missing subject, so callers can tell that no auth ran from an anonymous viewer. It takes id from id or uid, copies every other claim except derived and null-when-none keys, then sets name from name or displayName and email when they are non-empty strings. The comment says uid is kept so @user.uid still works, and that without this step @user.id would be undefined for an authenticated request and ownership filters would silently match no rows.

```mermaid
flowchart LR
A[Provider claims] --> B[normalizeUserContext]
B --> C[UserContext]
B -->|no subject| D[undefined]
```

## Personas
Lines: 127-203
personaFromIdentityRow turns a row of an identity entity into a viewer. It only guards that id is a non-empty string and copies every other field as a claim. findPersonaInRoster looks a persona up by id and falls back to role, using find and the nullish coalescing operator.

resolvePersonaSpec accepts either a bare id or role or a full JSON UserContext. If the trimmed text does not start with a brace, it looks in the roster and throws an Error that lists known personas, or says only JSON form works when the app declares no identity entity. If it is JSON, it parses inside try and catch, converts the claims with normalizeUserContext and throws when there is no id. The comment explains that a bad spec must fail at boot because no persona and a silently ignored persona look the same on screen. This is the ALMADAR_PERSONA contract for every host that presents an app as somebody.

```mermaid
flowchart LR
A[Persona spec] --> B[Roster lookup]
A --> C[JSON parse]
C --> D[normalizeUserContext]
B --> E[UserContext]
D --> E
```

The barrel file index.ts re-exports these names. The runtime, the compiled shell and the hosts import them wherever @user needs a value.
