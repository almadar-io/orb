## What this file is for
Lines: 1-24
This file is the host's sign-in route on iOS, the native twin of the web template's Login page. It lives in the bridge folder of the SwiftUI renderers. The provider call and the session live in OrbitalAuth; this view only collects input and shows the outcome.

SignInIds is an enum with no cases, used only as a namespace for static string constants. These are accessibility identifiers that UI tests use to find the title, the fields, the buttons and the status and error texts. An enum with no cases cannot be instantiated, which is why Swift code uses it as a namespace.

```mermaid
flowchart LR
A[SignInIds] --> B[OrbitalSignInView]
C[OrbitalViewModel] --> B
D[OrbitalAuth] --> C
```

## The view and its state
Lines: 17-56
OrbitalSignInView is a struct that conforms to View. It observes an OrbitalViewModel through the ObservedObject wrapper, so the view redraws when published properties change. The theme comes from the SwiftUI environment through a custom key path. Four State properties hold the email, the password, the failure message and a busy flag. State is local storage that SwiftUI owns and that triggers a redraw when it changes.

The body is a ScrollView holding a VStack. It chooses between three branches: a message when auth is not configured, a signed-in message with a sign-out button when the view model has a session, or the form. This is the only place the view picks what to show, and it reads the configured flag and the session from the view model. Below them an optional failure text is shown with if let. Modifiers such as padding, frame and background chain together, and each returns a new view value.

## The form and the sign-in action
Lines: 58-89
The form property is marked with ViewBuilder, which lets it return several views without a wrapper. It has an email TextField with an email content type, keyboard type and no autocapitalization or autocorrection, a SecureField for the password, and a submit button. The button text changes while busy and the button is disabled. Binding is written with a dollar sign, which passes a two-way reference to the state value.

The private run method takes an escaping async throwing closure. It clears the failure, sets busy, and starts a Task that awaits the closure. A caught error is turned into its localized description, which comes from the LocalizedError cases in OrbitalAuth. At the end busy is reset. This is Swift's do and catch error handling inside structured async work. The view model and its auth object are defined elsewhere, and the route itself is mounted by the host, as the comment on HOST_SIGN_IN_ROUTE says.
