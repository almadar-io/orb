## The setOwn helper
Lines: 1-4
This tiny file holds one function, setOwn, that writes a key onto an object as an own data property. The comment gives the reason: in JavaScript, assigning to the key __proto__ with ordinary assignment calls the prototype setter and changes the object's prototype. Object.defineProperty with a value creates a plain property instead, so __proto__ becomes an ordinary key. That closes off prototype pollution when keys come from untrusted data.

The function is generic over T. Its target parameter has the type of an object whose string keys map to T, and the value must be a T. The descriptor sets writable, enumerable and configurable to true so the result behaves like a normal assignment in every other way. The function returns void and mutates its target.

```mermaid
flowchart LR
A[Key and value] --> B[setOwn]
B --> C[defineProperty]
C --> D[Own property]
```

Other code in the package that builds objects from external keys calls setOwn instead of bracket assignment. The file defines nothing else and imports nothing.
