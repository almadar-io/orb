## What this file is for
Lines: 1-31

This is the sign-in page of the generated client. It offers Google sign-in, email and password sign-in and sign-up, and completing an email-link sign-in. It is a React function component typed React.FC, with all form data held in state.

A constant names the localStorage key for the email used in link sign-in. SignInNavState is a zod schema for the navigation state that a gated page sends here: a returnTo string matching a regular expression that requires a leading slash and forbids a second slash right after it, a guard against redirecting to another site.

The component declares six useState hooks: email, password, sign-up mode, display name, whether an email link is being completed, and the email for that completion. It reads loading, error and the auth actions from useAuthContext, plus navigate and the router location state.

## Effects
Lines: 32-63

The first useEffect redirects when the user is present. It parses the navigation state with safeParse and navigates to the returnTo path or the root with replace set, so the login page does not stay in history. Using safeParse means a malformed state is ignored instead of thrown.

The second effect runs when the dependencies change. If the current address is an email sign-in link, it reads the stored email. With a stored email it signs in with the link, clears the stored value, rewrites the address to the login path with history.replaceState and clears the flag. On failure it asks the user to type the email. Without a stored email it shows the prompt directly. The dependency array lists the functions the effect uses so React re-runs it only when they change.

```mermaid
stateDiagram-v2
[*] --> Form
Form --> Completing : email link opened
Completing --> Form : sign in done
Form --> Redirect : user present
```

## Handlers
Lines: 65-89

handleGoogleSignIn clears the error and awaits signInWithGoogle. handleEmailAuth takes a React.FormEvent, prevents the default submit, clears the error, and signs up with the display name or signs in, depending on the mode. handleCompleteEmailLink ignores an empty address, completes the link sign-in, clears the stored email, rewrites the address and resets state. These are async arrow functions that close over the state values.

## The markup
Lines: 91-222

The returned JSX is a card with a heading chosen by nested conditional expressions. When completing a link it shows an email form and an error box; otherwise it shows the Google button, a divider, and an email form with fields for the display name in sign-up mode, email and password, with autoComplete values changed by mode. The button label and the disabled state follow the loading flag, and a link-style button toggles between sign-in and sign-up. The logical and operator renders a block only when its left side is truthy. Styling is Tailwind utility classes with dark variants. The component is exported as the default.

## How the template uses it
Lines: 222-222

App.tsx renders it on the login route, and the components index file re-exports it by name. The auth actions it calls are provided by the shell-web auth package.
