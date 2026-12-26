import { app } from "@server/app.ts";
import { config } from "@server/config.ts";
import index from "../client/index.html";

const server = {
	hostname: config.serverBindHost,
	port: config.serverPort,
	fetch: app.fetch,
	routes: { "/": index },
} as const satisfies Bun.Serve.Options<undefined>;

export default server;
