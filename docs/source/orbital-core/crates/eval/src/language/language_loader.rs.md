## What this file is for
Lines: 1-26

This file wraps the language data loading functions of orbital_core_base so that every operator table the eval crate hands out has been certified against the evaluator's real operator set. The base crate knows the data format; only this crate knows which operators it actually implements, so the check lives here.

The first lines import the std prelude when the std feature is off, glob import language_data from orbital_core_base (with an allow for unused imports), and alias the same module as base_language_data. implemented is a private function that asks get_operator in the evaluator whether a name is implemented. certify calls certify_operator_data from the base crate and passes implemented as a function argument, so the base crate runs the check without depending on the evaluator. The error type is LanguageDataError.

certify_installed is a private function that certifies the installed table only once. It uses a static OnceLock holding a Result; get_or_init runs the closure the first time and clones the stored Result later. The comment says the installed table never changes after it loads, so one check is enough.

```mermaid
flowchart LR
A[base language data] --> B[certify]
C[get_operator] --> B
B --> D[operator_data]
```

## Entry points
Lines: 23-87

preflight runs the base preflight and then certifies the installed table. operator_data returns a static reference to the installed OperatorData after certification. operator_data_after_preflight returns the same reference but panics with the error code if it fails, with a message that says the entry point must call operator_data first. The pattern is a match on a Result with a panic in the Err arm.

load_operator_data and load_operator_data_for are compiled only with the std feature, since they take std::path::Path arguments to find language data on disk. Each loads data from a start directory and a user store, certifies it and returns it, using the question mark operator for errors.

parse_language_bundle parses a bundle text for a running version and certifies the operator part, returning a tuple of LanguageData, OperatorData and a Vec of VocabularyPack. install_language_bundle parses a bundle, then installs the language data, the operator data and the vocabulary packs with install functions that come from the glob import and from the base crate. The first two results are discarded with let underscore; the packs result is propagated.

## How the crate uses it
Lines: 87-87

The crate root declares this file as the public module language_loader through a path attribute. Hosts and the command line call these functions to load and install the language before evaluating anything. The data types and the install functions are defined in orbital_core_base.
