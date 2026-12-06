## What this file is for
Lines: 1-37

ServerBridge is a thin React context around an event transport, used by the OrbPreview component when it talks to a server. The header lists the lifecycle: register the schema on mount, forward events, apply server effects, propagate server events, and unregister on unmount. The long comment then says the real work moved. EventTransport, from the shell-runtime client, is the one owner of the HTTP request and response leg, and sending, folding and re-fanning events belong to the client role in a circuit kernel hook. This provider keeps only the register and unregister lifecycle and two facts, connected and carriesCircuitState.

The imports are React hooks, the OrbitalSchema type, the EventTransport and AccessTokenProvider types from the package index, and createHttpTransport renamed to createRuntimeHttpTransport.

## Types
Lines: 39-70

ServerBridgeContextValue has four fields. connected says registration succeeded. carriesCircuitState, taken from the register result, is true for the stateless topology, where a posted leg must carry traits and entity data, and false when the server holds the circuit state. topologyKnown becomes true once register has resolved, so carriesCircuitState is real and not a guess. transport is the one transport the bridge manages.

ServerBridgeTransport is a type alias to EventTransport, marked deprecated with a JSDoc tag and kept for in-package imports. AccessTokenProvider is re-exported with export type, which is erased at compile time.

## Context and the safe hook
Lines: 72-97

ServerBridgeContext defaults to null. useServerBridge never throws. With no provider it returns a stub: connected, carriesCircuitState and topologyKnown are false, and the transport is an object literal with async methods. register resolves to success false, unregister does nothing, and send throws an Error saying there is no provider. An object literal can satisfy an interface by structure, so no class is needed. Callers treat that no-op transport as offline.

```mermaid
classDiagram
class ServerBridgeContextValue
class EventTransport
ServerBridgeContextValue --> EventTransport : transport
EventTransport : register
EventTransport : unregister
EventTransport : send
```

## The provider
Lines: 99-188

ServerBridgeProviderProps takes a schema, an optional serverUrl, an optional custom transport, an optional getAccessToken and children. The doc comments say a custom transport suits in-process execution, that it excludes serverUrl, and that the token goes on every fetch and on the request that mints the stream ticket, because EventSource cannot set headers.

The function first throws if neither or both of serverUrl and transport are given. Three useState values hold connected, carriesCircuitState and topologyKnown. A useMemo picks the custom transport or builds an HTTP one with createRuntimeHttpTransport, using a non-null assertion on serverUrl that the earlier checks justify. Two useCallback wrappers call register with the schema and unregister.

A useEffect registers on mount. A local cancelled flag guards against a promise that resolves after unmount. The then callback sets the three states. The cleanup sets cancelled, resets connected and topologyKnown, and unregisters.

```mermaid
sequenceDiagram
participant Provider
participant Transport
participant Kernel
Provider->>Transport: register schema
Transport->>Provider: success and carriesCircuitState
Provider->>Kernel: transport via context
Provider->>Transport: unregister on unmount
```

The provider renders the context Provider with the four values. OrbPreview and the circuit kernel hook read it through useServerBridge. The transport implementation is defined in another package.
