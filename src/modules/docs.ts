import { Scalar } from "@scalar/hono-api-reference";
import { config } from "@src/config";
import type { Config } from "@src/schema/schemaConfig";
import { httpStatusCode } from "@src/schema/schemaHttpStatusCodes";
import { Hono, type MiddlewareHandler } from "hono";
import { openAPIRouteHandler } from "hono-openapi";

const openApiJsonUri = "/openapi.json";
const scalarUri = "/docs";
const hideDocs = config.env === ("production" satisfies Config["env"]);

const docsGuard: MiddlewareHandler = async (c, next) => {
	if (hideDocs) {
		return c.json({ error: "not found" }, httpStatusCode.notFound);
	}
	return await next();
};

const setupDocs = (routes: Hono) => {
	const openApiHandler = openAPIRouteHandler(routes, {
		documentation: {
			info: {
				title: config.name,
				version: config.version,
				description: config.description,
			},
		},
	});

	return new Hono({ strict: false })
		.use(openApiJsonUri, docsGuard)
		.use(scalarUri, docsGuard)
		.get(openApiJsonUri, openApiHandler)
		.get(scalarUri, Scalar({ url: openApiJsonUri }));
};

export { setupDocs };
