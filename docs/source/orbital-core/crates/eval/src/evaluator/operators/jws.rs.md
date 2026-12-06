## What this file is for
Lines: 1-62
This file implements jws/verify, the one place where a compact JSON Web Signature is checked, tagged in the header as rule EXEC-IDENTITY-2 of the execution semantics. The header says the answer is pure: it depends only on the token, the keys, the options and the dispatch clock, so a replay recomputes the same value. It sits in the operators module of the eval crate.

A const array OPTIONS lists the four allowed option names, and a type alias Json names serde_json's map from string to value. refusal builds the failure answer as an object with error and kind fields. A refusal is a normal return value, not a Rust error, so a program can branch on it. invalid builds a real error for a misused call and prefixes the operator name.

Options is a plain struct holding issuer, audience, skew in milliseconds and an allow-unsigned flag. options_of reads it from an object value. It rejects unknown keys using find over the keys, uses a closure named text that requires a non empty string, and reads the skew with a pattern value @ (Value::Number(_) | Value::Int(_)) that binds the matched value while checking either numeric variant. A guard on the match arm, Some(n) if n.is_finite() && n >= 0.0, restricts the skew to a finite non negative number.

## Keys and signatures
Lines: 63-134
segment_json decodes a base64url segment and parses it as a JSON object. The question mark operator works on Option here, so each step that fails returns None. member and member_bytes read fields of a key record, with an explicit lifetime a that ties the returned string slice to the key it came from.

key_verifies picks a verification routine by the algorithm: for RS256 it reads the n and e members and compares the RSA verdict with Valid, and otherwise requires the curve P-256 and calls the ECDSA verifier. The tuple of two Options matches both members at once.

check_signature filters the key set in a chain: key type, declared alg if any, and key id if the header has one, using Option::is_none_or to treat a missing field as a pass. Its return type, Result of unit and a tuple of two static strings, carries a refusal kind and message for the failure case. It returns a key refusal when no key fits, a malformed refusal for bad base64url, and a signature refusal when no candidate verifies. seconds reads a numeric claim and returns Result with the unit type as the error.

```mermaid
flowchart LR
A[options of] --> B[verify]
C[check signature] --> B
D[key verifies] --> C
E[spread claim] --> B
```

## Spreading claims and verifying
Lines: 135-247
spread_claim recursively flattens a claim into leaves named by dotted paths. It matches on serde_json's value enum: an object recurses, a string, number or boolean is a leaf, an array is a leaf only when every item is a string, and a null or other array is an error carrying the path. The output vector is passed as a mutable reference, so one allocation collects every leaf, and the lifetime a lets leaves borrow from the parsed claims.

verify is the main function. It splits the token on dots and uses a slice pattern, let [a, b, c] = parts.as_slice() else, to demand exactly three segments. It decodes header and claims, reads alg and kid, and matches on alg. For RS256 and ES256 it checks the signature over the first two segments. For none it accepts only when the options allow unsigned tokens and the issuer matches, and requires an empty signature. Any other alg is refused.

Then it checks time: the expiry is converted from seconds to milliseconds and compared with the dispatch clock now_ms plus skew, and nbf is compared with a subtracted skew. It checks issuer, audience (a string or a list), subject and the closed claim type. The result is built with Value::sealed(VERIFIED, fields), a value that only the kernel can create.

```mermaid
stateDiagram-v2
[*] --> Parsed
Parsed --> SignatureOk : alg checked
SignatureOk --> TimeOk : exp and nbf
TimeOk --> ClaimsOk : iss aud sub
ClaimsOk --> [*] : Verified
```

## The operator
Lines: 248-269
JwsVerifyOp implements StrictOperator. It requires three arguments, reads the options, checks that the keys argument is an array of objects, and calls verify with ctx.now_millis(), the dispatch clock from the binding context. Taking time from the context instead of the system clock is what keeps the operator pure and replayable.

## Tests
Lines: 270-509
The tests module loads a JSON fixture with include_str!, which embeds the file in the binary at compile time. call_at sets the context clock and evaluates a jws/verify form. Tests check that RS256 and ES256 tokens verify to a sealed record with all claims, that each failure answers its own kind, that a tampered payload fails the signature and an HMAC algorithm is refused, that wrong key types, curves or declared algorithms never verify, and that the clock and skew decide exp and nbf at the boundary.

Further tests cover unsigned tokens, spreading nested claims, claims outside the closed type, misuse raising an evaluation error rather than a refusal, and purity. The last two tests show the seal: a Verified value cannot be forged by a literal, a cast, a json/parse call or a wire round trip, and misfit_of_shape accepts only the genuine sealed value for the declared type. The registry in the parent module, defined elsewhere, exposes this operator.
