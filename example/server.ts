import { WebSocketServer } from "ws";
import { TypedWebSocket } from "../dist/index.js";

import { sleep } from "./shared.ts";
import type { Events } from "./shared.ts";

export async function server(): Promise<void> {
  const wss = new WebSocketServer({
    port: 8080,
  });

  wss.on("connection", async (ws) => {
    const tws = new TypedWebSocket<Events>(ws);

    tws.on("register", (name: string) => {
      console.log(`SERVER: registered ${name}`);
    });

    for (let i = 0; ; i++) {
      await sleep(1000);
      tws.send("ping", i);
    }
  });
}
