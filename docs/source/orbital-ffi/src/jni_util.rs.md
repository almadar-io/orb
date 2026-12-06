## What this file is for
Lines: 1-19
This file holds shared marshaling code for the two JNI bridges, jni_kernel_bridge and jni_bridge, which expose the crate to Kotlin on Android. The header makes two points. A jstring is an opaque JNI reference, never a const char pointer, so real conversion is needed. And a panic must never unwind across the JNI boundary into the JVM, so every exported Java function wraps its body in a panic-safe call. Having one place for both means neither bridge repeats them.

The bridges do not duplicate kernel logic against the jni object API. They convert Java strings into owned CStrings, call the existing C ABI, and turn the returned C string back into a jstring, freeing the C string through the caller's own free function. The imports are JString, jstring and JNIEnv from the jni crate, CStr and CString, and catch_unwind with AssertUnwindSafe.

## Reading arguments
Lines: 21-41
required_cstring takes a mutable JNIEnv and a JString reference and returns an Option of CString. It gives None for a null Java reference, for a get_string failure, and for text containing an embedded nul, which a CString cannot hold. The question mark operator works on Option here, so each failing step returns None early. The lifetime tick underscore marks lifetimes the code does not need to name.

optional_cstring covers Kotlin nullable strings. A null reference is None, which is different from Some holding an empty string, and anything else goes through required_cstring.

## Returning results
Lines: 43-73
string_to_jstring creates a Java string from a Rust str and returns the raw jstring, or a null pointer on allocation failure. take_c_string_as_jstring is an unsafe function. It takes a result pointer from the C ABI and a function pointer for freeing, typed unsafe extern C fn. A function pointer is a value that names a function with a fixed signature. If the pointer is null it returns a Java null. Otherwise it copies the text with to_string_lossy and into_owned, frees the C string, and builds the jstring. The doc comment has a Safety section stating the caller's duty: the pointer must be null or come from the matching allocator and must not be used again.

```mermaid
flowchart LR
A[JString] -->|required_cstring| B[CString]
B --> C[C ABI call]
C --> D[Owned C string]
D -->|take_c_string_as_jstring| E[jstring]
```

## Catching panics
Lines: 75-97
catch_panic is generic over the result type and takes any closure that can be called once, written impl FnOnce returning T. It runs the closure inside catch_unwind with AssertUnwindSafe, which promises the compiler that no broken state is observed after a panic, and turns the caught payload into a String. The long comment explains a subtle point: passing a reference to the Box would treat the Box itself as the Any value, so every downcast would miss, while dereferencing first reaches the real payload.

panic_message downcasts the payload to a str or a String, the two types a panic message takes, and otherwise returns the text unknown panic. Downcasting checks a type at run time through the Any trait.

## Tests and how the crate uses the file
Lines: 99-131
The tests cover only the pure helpers, because JString conversion needs a live JVM. They check that a normal closure returns Ok, that a literal panic and a formatted panic message are captured, and that an unknown payload type falls back. The comment says the symbol-drift tests in the bridge files and an on-device proof cover the rest.

Both jni_kernel_bridge and jni_bridge import these functions and wrap every exported Java symbol in catch_panic, which is defined here and used there.

```mermaid
stateDiagram-v2
[*] --> Running
Running --> Ok : closure returns
Running --> Caught : panic payload
Caught --> Err : panic_message text
```
