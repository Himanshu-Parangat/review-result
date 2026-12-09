import { Scalar } from "@scalar/hono-api-reference";
import { config } from "@src/config";
import { healthRoute } from "@src/modules/health";
import type { Config } from "@src/schema/schemaConfig";
import { Hono } from "hono";
import { openAPIRouteHandler } from "hono-openapi";

const apiRoutes = new Hono({ strict: false }).route("/", healthRoute);

const docsEnabled = {
	development: true,
	production: false,
} as const satisfies Record<Config["env"], boolean>;

const docsPaths = {
	openApiJson: "/openapi.json",
	scalar: "/docs",
} as const;

const app = new Hono({ strict: false }).route("/", apiRoutes);

if (docsEnabled[config.env]) {
	app
		.get(
			docsPaths.openApiJson,
			openAPIRouteHandler(apiRoutes, {
				documentation: {
					info: {
						title: config.name,
						version: config.version,
						description: config.description,
					},
				},
			}),
		)
		.get(docsPaths.scalar, Scalar({ url: docsPaths.openApiJson }));
}

type AppType = typeof apiRoutes;

export { type AppType, app };
