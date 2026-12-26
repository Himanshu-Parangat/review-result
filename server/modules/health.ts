import { httpStatusCode } from "@server/schema/schemaHttpStatusCodes.ts";
import { defineRoute } from "@server/shared/defineRoute.ts";
import { Hono } from "hono";
import z from "zod";

const responseSchema = z.object({ status: z.literal("ok") }).meta({
	id: "healthResponse",
	description: "Service is up and able to handle requests",
});

const health = defineRoute(
	{
		summary: "Health Check",
		description:
			"Returns the service health status. Used by load balancers, orchestrators, and monitoring systems to verify the application is running.",
		deprecated: false,
		responses: {
			[httpStatusCode.ok]: {
				description: "Service is healthy",
				schema: responseSchema,
			},
		},
	},
	({ respond }) =>
		respond(httpStatusCode.ok, { status: "ok" } as const satisfies z.output<
			typeof responseSchema
		>),
);

const healthRoute = new Hono({ strict: false }).get(
	"/health",
	health.docs,
	health.handler,
);

export { healthRoute };
