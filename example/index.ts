import WebSocket, { WebSocketServer } from "ws";

import { TypedWebSocket, TypedWebSocketList } from "../dist/index.js";

interface Events {
  foo: (name: string) => void;
  bar: () => void;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function server(): Promise<void> {
  const wss = new WebSocketServer({
    port: 8080,
  });

  wss.on("connection", async (ws) => {
    const tws = new TypedWebSocket<Events>(ws);
    tws.on("foo", (name: string) => {
      console.log(`Hello ${name}`);
    });

    for (let i = 0; i < 5; i++) {
      await sleep(1000);
      tws.send("bar");
    }
  });
}

async function client(): Promise<void> {
  const ws = new WebSocket("ws://localhost:8080/");
  const tws = new TypedWebSocket<Events>(ws);

  const twsl = new TypedWebSocketList<Events>(
    tws,
    new TypedWebSocket<Events>(new WebSocket("ws://localhost:8080")),
  );

  await twsl.open();
  twsl.send("foo", "World");

  for (let i = 0; i < 5; i++) {
    const event = await twsl.receive(["foo", "bar"], 2000).catch(() => {
      console.log("nothing received");
    });
    console.log(`Received ${event}`);
  }
  console.log("loop finished");
}

async function main(): Promise<void> {
  server();
  client();
}

main().catch((error) => {
  console.error(error);
});
