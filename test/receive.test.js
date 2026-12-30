import assert from "node:assert/strict";
import test from "node:test";

import { TypedWebSocket, TypedWebSocketList } from "../dist/index.js";

function pair() {
  const ws = {};
  const socket = new TypedWebSocket(ws);
  const emit = (event) => ws.onmessage({ data: JSON.stringify({ event }) });
  return { socket, emit };
}

test("an empty filter receives the next event alongside explicit receivers", async () => {
  const { socket, emit } = pair();
  const any = socket.receive([], 100);
  const ready = socket.receive("ready", 100);
  const later = socket.receive(["done", "error"], 100);
  await emit("ready");
  await emit("done");
  assert.deepEqual(await Promise.all([any, ready, later]), ["ready", "ready", "done"]);
});

test("a message without an event does not satisfy an empty filter", async () => {
  const { socket, emit } = pair();
  const any = socket.receive([], 100);
  await emit(undefined);
  await emit("update");
  assert.equal(await any, "update");
});

test("a socket list can wait for any event", async () => {
  const a = pair();
  const b = pair();
  const sockets = new TypedWebSocketList(a.socket, b.socket);
  const filter = [];
  const independent = a.socket.receive(filter, 100);
  const any = sockets.receive(filter, 100);
  await b.emit("ready");
  assert.equal(await any, "ready");
  await a.emit("later");
  assert.equal(await independent, "later");
});

test("an empty filter still respects the timeout", async () => {
  const { socket } = pair();
  await assert.rejects(socket.receive([], 1));
});
