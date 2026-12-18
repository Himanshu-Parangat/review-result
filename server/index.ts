import { app } from "@server/app";
import { config } from "@server/config";
import index from "../client/index.html";

const server = {
	hostname: config.serverBindHost,
	port: config.serverPort,
	fetch: app.fetch,
	routes: { "/": index },
} as const satisfies Bun.Serve.Options<undefined>;

// biome-ignore lint/style/noDefaultExport: Required by bun
export default server;
