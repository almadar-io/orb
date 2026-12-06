## What this file is for
Lines: 1-33
This file defines usePageHead, a hook that writes the active page's document head on client navigation: title, description, canonical link, social tags and the robots directive. The header says it follows the same declared contract the build writes into each route document, with translated metadata resolved from the active locale's catalog. Entering an authenticated or noindex page drops the public tags and declares noindex.

It imports resolvePageMeta and several types from the core package, and useTranslate from the renderer core module. PageHeadInput is the input shape: optional title and description of type PageMeta, access, indexing, the app origin for the canonical URL, the site name, the concrete path, a readonly list of locale alternates, a default locale and an image URL. The readonly array type means this hook will not mutate the list.

## Owned tags
Lines: 35-43
OWNED is the attribute name data-orb-head. A module-level variable shellTitle remembers the document title that was there before the hook first changed it. The helper ownedTag creates a meta or link element, sets each attribute from a record and adds the marker attribute. The tag parameter is a union of two string literals, so only those two element types are accepted. The marker is how the hook later finds its own tags and no one else's.

## Deriving values during render
Lines: 45-63
The hook takes messages and locale from useTranslate. The title and description are resolved with resolvePageMeta, passing a lookup closure into the catalog. A page is public unless its access is authenticated or its indexing is noindex. The canonical URL joins the origin, with trailing slashes stripped by a regular expression, and the path.

The hreflang list is built as pairs of locale and absolute URL from each alternate, plus an x-default pair taken from the alternate whose locale equals the default locale. The pairs are then collapsed into one string, one line per pair. A comment explains the choice: a locale has no space and a URL no newline, so the line is easy to split again. Using a string for the dependency avoids comparing arrays by reference.

## Writing the head
Lines: 65-100
The effect does nothing when there is no input or no document. The nullish assignment operator saves the original title once, then the title becomes the page title, else the site name, else the saved shell title. It builds the tag list: noindex robots when private; for public pages the description and og:description, og:title, canonical link and og:url, og:site_name, og:locale, image tags including the Twitter card, and one alternate link per hreflang line, splitting each line at its first space.

Then it removes every stale element carrying the marker and appends the new ones. The comment says the build's route document marks its tags the same way, so the first client navigation replaces them. The cleanup removes the tags this run added.

```mermaid
flowchart LR
A[PageHeadInput] --> B[resolvePageMeta]
B --> C[ownedTag]
C --> D[document head]
```

Pages elsewhere in the renderer call usePageHead with a page's metadata; the compiler that stamps the head is defined elsewhere.
