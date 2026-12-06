## What this file is for
Lines: 1-26
This script suggests domain-specific components for a client's design system from an .orb schema. It imports fs and path. Two interfaces describe the data. ComponentSuggestion has a name, description, a category that is a string union of atoms, molecules, organisms and templates, a list of props with name, type and description, a reasoning string, a priority union of high, medium and low, and a code sketch. DomainComponents groups a domain name, keywords and a list of suggestions.

## The suggestion table
Lines: 27-366
DOMAIN_COMPONENTS is an array of DomainComponents covering garden, healthcare, ecommerce and game. Each domain has a keyword list used for detection and several components. The garden domain has the most: a garden view, a plant card, a growth meter, a trust meter, a care indicator and a seasonal calendar. Healthcare has a patient card, a vitals display and an appointment slot. Ecommerce has a product card, a cart summary and a price tag. Game has character stats and a quest tracker.

Each component carries its code sketch as a template literal holding React source text. The sketch is data inside a string, so TypeScript never checks it; some escape sequences, like an escaped backtick and dollar sign, appear because the sketch itself contains a template literal. One suggestion's reasoning mentions a named client request, which shows the table is hand-authored for particular projects.

## Detecting domains
Lines: 367-406
OrbitalSchema is a small local interface with only the fields read. detectDomains builds one lowercase search string by joining the schema name, the description, every orbital name, and every entity field name, using the spread operator, flatMap and optional chaining. It then loops over the domains and their keywords, and the first keyword found by includes adds the domain once and breaks out of the keyword loop with break. The match is a substring match, so a short keyword can match inside a longer word.

```mermaid
flowchart LR
A[Schema text] --> B[detectDomains]
C[DOMAIN_COMPONENTS] --> B
B --> D[Domain list]
D --> E[suggestComponents]
```

## suggestComponents
Lines: 407-432
suggestComponents is exported. It reads and parses the schema file, detects domains, prints them, and collects the matching components from the table with find and a spread push. It sorts by priority using an object that maps each priority string to a number, indexed by the typed priority field, so the sort is stable and typed. It returns an object with the domains and the sorted suggestions.

## Generating stubs
Lines: 433-479
generateComponentStubs takes suggestions and an output folder. For each it creates a folder named by category, builds a props interface from the prop list, where each prop is marked optional with a question mark unless its type text already contains one, and builds the file text: a header comment, imports of React and a class name helper, the props interface, and a function whose body is the stored code sketch. It writes the file and logs it. The generated file's function signature is followed by a TODO comment and the sketch, which itself starts with its own function, so the stub may need hand repair.

## The command line and how the crate uses it
Lines: 480-509
When run directly, as checked with require.main and module, the script prints usage and exits if no schema is given, prints each suggestion with its priority in upper case, and with the generate flag writes stubs into the named folder. The design system generator script imports suggestComponents and generateComponentStubs from this file.
