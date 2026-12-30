# Typed-WS

A TypeScript library for strongly typed WebSockets.

Pass an empty list to `receive` to wait for the next event and get its name:

```ts
const event = await socket.receive([]);
```

Pass an event name or a non-empty list to wait only for those events.
The optional timeout still applies in either case.
