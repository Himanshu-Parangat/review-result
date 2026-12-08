import { httpStatusCode } from "@src/schema/schemaHttpStatusCodes";
import { type Context, Hono } from "hono";
import { describeRoute, resolver } from "hono-openapi";
import z from "zod";

const responseSchema = z
	.object({
		status: z.literal("ok").meta({ description: "Service is up and able to handle requests" }),
	})
	.meta({ id: "healthResponse" });

const route = describeRoute({
	summary: "Health Check",
	description:
		"Returns the service health status. Used by load balancers, orchestrators, and monitoring systems to verify the application is running.",
	deprecated: false,
	responses: {
		[httpStatusCode.ok]: {
			description: "Service is healthy",
			content: {
				"application/json": {
					schema: resolver(responseSchema),
				},
			},
		},
	},
});

const handler = (c: Context) =>
	c.json({ status: "ok" } as const satisfies z.output<typeof responseSchema>, httpStatusCode.ok);

const healthRoute = new Hono({ strict: false }).get("/health", route, handler);

export { healthRoute };
