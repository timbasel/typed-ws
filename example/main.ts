import { client } from "./client.ts";
import { server } from "./server.ts";

async function main(): Promise<void> {
  server();
  client("Client 1");
  client("Client 2");
}

main().catch((error) => {
  console.error(error);
});
