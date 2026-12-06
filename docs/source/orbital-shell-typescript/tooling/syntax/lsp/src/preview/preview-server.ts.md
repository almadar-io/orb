## What this file is for
Lines: 1-42
This file defines PreviewServer, an HTTP and WebSocket server for the live right-to-left preview. It runs inside the language server process, binds to an automatically assigned port, serves rendered HTML and pushes live updates. It has two modes: pinned, where a page is locked to one document through a doc query parameter, and follow, where the page tracks the active editor file.

The imports are node http, fs and path, the ws library classes WebSocketServer and WebSocket, and the renderers and shell defined in sibling files. A constant FOLLOW is a sentinel string for followers. WsClient pairs a socket with a document URI or the sentinel. DocState keeps the URI, the text and the rendered HTML. LogFn is a type alias for a function from string to void.

## The class and its constructor
Lines: 43-102
PreviewServer has private fields for the HTTP server, the WebSocket server, the port, a list of clients, a Map of documents, the active URI, a logger and a port file path. The port file lives in the temp directory and includes the process id, so other tools can find the server.

The constructor creates the HTTP server with a handler bound to this, which fixes the value of this inside the callback. It creates the WebSocket server with noServer set, which means it does not listen itself. It listens for the upgrade event on the HTTP server. Paths other than /ws are destroyed. The doc parameter chooses pinned or follow mode. After handleUpgrade, the client is added to the list. A follower immediately gets the active document as a switch message. Close and error handlers remove the client with a filter.

```mermaid
sequenceDiagram
Browser->>HttpServer: upgrade to ws
HttpServer->>WebSocketServer: handleUpgrade
WebSocketServer->>Browser: switch message
```

## Starting, notifying and stopping
Lines: 103-196
start cleans stale port files, then returns a Promise that listens on port zero on the dual-stack address. In the callback it reads the assigned port, logs it, writes the port file inside try and catch, and resolves. If the address is not an object it rejects. getPort returns the port.

notifyDocumentChanged renders the document, stores it, makes it the active one, pushes an update to clients pinned to that URI and a switch to followers. notifyDocumentClosed removes the document, tells pinned clients, and clears the active URI if it was this one. stop closes every client in try blocks, closes both servers and removes the port file.

cleanStalePortFiles lists the temp directory, matches names with a regular expression for the process id, and checks whether that process is alive with process.kill and signal zero, which sends no signal and only tests existence. If it throws, the process is gone, so the stale file is deleted.

## The HTTP routes
Lines: 197-298
handleHttp parses the URL and routes by path. The health route returns JSON with the port, active URI and known documents. A POST to set-active loads the document, makes it active and pushes a switch to followers. The render route returns the HTML of any file as JSON with no caching. The active route is what the page polls in follow mode. The preview route returns the full page from htmlShell, with the active or last known document in follow mode, or the named one in pinned mode, and a no-content message when nothing is found. Anything else is a 404.

## Helpers
Lines: 299-386
getOrLoadDocument returns cached HTML or reads the file from disk. lastKnownUri returns the last key of the map. renderDocument picks a renderer by file extension: orb uses renderOrb, md uses renderMarkdown, and anything else is shown as escaped preformatted text.

pushToSubscribers and pushToFollowers are near twins. They serialize a message once, send it to each matching client whose socket is open, collect clients that throw, and remove them. uriToFilePath handles only file URIs by decoding the part after the scheme.

The language server source, defined elsewhere, creates the server, calls start, and forwards editor open, change and close events to the notify methods.
