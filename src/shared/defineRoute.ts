import type { Prettify } from "@src/shared/types";
import type { Context, TypedResponse } from "hono";
import type { BlankEnv, Env } from "hono/types";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { type DescribeRouteOptions, describeRoute, resolver } from "hono-openapi";
import type z from "zod";

type ZodOpenApiResponseSpecMap = {
	[StatusCode in ContentfulStatusCode]?: {
		description: string;
		schema: z.ZodType;
	};
};

type ZodOpenApiRouteSpec<
	ZodOpenApiResponseMap extends ZodOpenApiResponseSpecMap = ZodOpenApiResponseSpecMap,
> = Prettify<Omit<DescribeRouteOptions, "responses"> & { responses: ZodOpenApiResponseMap }>;

type AllowedResponse<RouteSpec extends ZodOpenApiResponseSpecMap> = {
	[Code in keyof RouteSpec & ContentfulStatusCode]: TypedResponse<
		z.output<NonNullable<RouteSpec[Code]>["schema"]>,
		Code,
		"json"
	>;
}[keyof RouteSpec & ContentfulStatusCode];

function defineRoute<
	const ZodOpenApiRouteSpecInput extends ZodOpenApiResponseSpecMap,
	const AllowedReturnType extends AllowedResponse<ZodOpenApiRouteSpecInput>,
	EnvType extends Env = BlankEnv,
>(
	routeSpec: ZodOpenApiRouteSpec<ZodOpenApiRouteSpecInput>,
	handler: (entry: Context<EnvType>) => AllowedReturnType | Promise<AllowedReturnType>,
) {
	const responses: DescribeRouteOptions["responses"] = {};

	for (const [statusCode, responseMapEntry] of Object.entries(routeSpec.responses)) {
		responses[statusCode] = {
			description: responseMapEntry.description,
			content: { "application/json": { schema: resolver(responseMapEntry.schema) } },
		};
	}

	const docs = describeRoute({ ...routeSpec, responses });

	return { docs, handler };
}

export { defineRoute, type ZodOpenApiRouteSpec };
