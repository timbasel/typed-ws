import { WebSocket } from "ws";
import { TypedWebSocket } from "../dist/index.js";

import type { Events } from "./shared.ts";

export async function client(name: string): Promise<void> {
  const ws = new WebSocket("ws://localhost:8080/");
  const tws = new TypedWebSocket<Events>(ws);

  await tws.open();

  console.log(`${name}: register`);
  tws.send("register", name);

  tws.on("ping", (id): string => {
    console.log(`${name}: ping ${id}`);
    return "pong";
  });
}
