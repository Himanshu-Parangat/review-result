import { httpStatusCode } from "@src/schema/schemaHttpStatusCodes";
import { defineRoute } from "@src/shared/defineRoute";
import { Hono } from "hono";
import z from "zod";

const responseSchema = z
	.object({
		status: z.literal("ok").meta({ description: "Service is up and able to handle requests" }),
	})
	.meta({ id: "healthResponse" });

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
	(c) => c.json({ status: "ok" }, httpStatusCode.ok),
);

const healthRoute = new Hono({ strict: false }).get("/health", health.docs, health.handler);

export { healthRoute };
