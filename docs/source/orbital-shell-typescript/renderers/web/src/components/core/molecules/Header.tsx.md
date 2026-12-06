## What this file is for
Lines: 1-62

Header is a React component in the web renderer of the TypeScript shell. It is the top bar of a page: a menu toggle, a brand with a logo and name, optional navigation, optional search, and a user avatar. The header comment says it was styled to match the main layout's mobile header, and the props allow a desktop variant too.

The imports include the lucide-react menu and close icons, a SearchInput and a TopNavItem from sibling files, and many atoms. HeaderLook is a union of five visual treatments: hero, compact bar, breadcrumb, contextual and editorial banner. lookStyles is a Record keyed by that union with Tailwind classes. Some of them use arbitrary variants, such as a selector for each h1 inside the header, to change the title size without changing markup.

HeaderNavigationItem has a label, an optional href, an onClick, an icon, a badge, an active flag and children, which makes the type recursive: a navigation item may hold items of the same type for a dropdown. HeaderUserAvatar has a source, an alt text and initials.

```mermaid
classDiagram
HeaderProps --> HeaderNavigationItem : navigationItems
HeaderProps --> HeaderUserAvatar : userAvatar
HeaderProps --> HeaderLook : look
HeaderNavigationItem --> HeaderNavigationItem : children
```

## The props
Lines: 63-176

HeaderProps extends A11yProps. Each prop has a doc comment, and some carry default tags. Logo may be any React node, and a separate logoSrc takes an image URL. Navigation items, menu toggle props, search props, user avatar and name, an onUserClick callback, an actions node, a sticky flag, a variant of mobile or desktop, a look, onLogoClick, brandHref, className, and isLoading and error round out the list. The comment on look says it is orthogonal to the structural variant. isLoading and error are declared but this component does not use them in the code that follows.

## Brand and defaults
Lines: 177-243

The component destructures its props with defaults: brandName defaults to KFlow, the menu toggle is shown, the header is sticky, the variant is mobile and the look is compact bar. The placeholder falls back to a translated Search string.

brandContent is a JSX fragment held in a constant. It picks the logo with nested conditional expressions: a string logo or logoSrc becomes an Image, a node logo is used as is, and otherwise nothing. The image has an empty alt text, because the comment says the brand name beside it names the brand once and the logo is decorative. The user initials come from the avatar initials, the first letter of the name uppercased with optional chaining, or the letter U.

The root is a Box rendered as a header element, with classes from the look, a sticky position when asked, and a class that hides it on large screens in the mobile variant.

## Left, center and right sections
Lines: 244-337

The left group has the menu toggle, a ghost Button that swaps a close icon and a menu icon by the open flag and sets a translated aria-label. The brand is a Button link when brandHref is set, and otherwise a stack made pressable by pressableProps when an onLogoClick exists.

The center holds navigation items only for the desktop variant when the list is not empty. Each is a TopNavItem with a key from the href or the label and index. The search input is shown on large screens only when showSearch is true.

The right group shows the custom actions node and, when there is an avatar or a name, a round ghost Button. It shows an Avatar when there is an image source, and the initials otherwise.

The component sets displayName. Page layouts in the renderer use this header, and shell wrappers decide when to pass the mobile or the desktop variant. TopNavItem, SearchInput and the atoms are defined elsewhere.

```mermaid
flowchart LR
A[Menu toggle] --> D[Header bar]
B[Brand] --> D
C[Navigation or search] --> D
E[Actions and avatar] --> D
```
