## What this file is for
Lines: 1-8
This file is the Chrome extension's answer to the kernel's auth consent ask. It imports consentFromRedirect, HostAskError and the HostConsentRequest and HostConsentAnswer types from the shell-runtime's kernel host module. In this design the kernel decides that consent is needed and builds the authorize URL, and the host only performs the raw browser step and returns what came back.

ChromeIdentityApi is an interface with one method, launchWebAuthFlow, taking a URL and an interactive flag and returning a Promise of a redirect URL or undefined. It describes only the one chrome.identity call the consent uses. Declaring a narrow interface instead of using Chrome's full type keeps the file testable with a small fake.

```mermaid
flowchart LR
A[HostConsentRequest] --> B[chromeConsent]
B --> C[launchWebAuthFlow]
C --> D[Redirect URL]
D --> E[HostConsentAnswer]
```

## chromeConsent
Lines: 9-23
chromeConsent takes a function that looks up the identity API, called identity, and returns an async function from a consent request to a consent answer. Taking a lookup function rather than the API itself means the lookup happens at call time, so an API that appears later still works. This is a closure: the returned function captures identity.

Inside, it calls identity and, if the result is undefined, throws HostAskError with kind unavailable and a message saying the extension needs the identity permission. It then calls launchWebAuthFlow inside try and catch with the request's authorizeUrl and interactive true. A thrown error becomes HostAskError with kind denied, using the error message when it is an Error and String of the value otherwise. If the redirect is undefined it throws denied with a specific message. Finally it returns consentFromRedirect of the redirect, which, per the doc comment, extracts the code and state from the returned URL. consentFromRedirect is defined in the shell-runtime package, not here.

Throwing a typed HostAskError with a closed kind is the error handling idea: the kernel can map each kind to a reason without reading message text. The host index re-exports chromeConsent and ChromeIdentityApi, and the extension's worker wires it into the kernel's ask handling.

```mermaid
stateDiagram-v2
[*] --> Looking
Looking --> Unavailable : no api
Looking --> Waiting : api found
Waiting --> Denied : error or no redirect
Waiting --> Answered : redirect
```
