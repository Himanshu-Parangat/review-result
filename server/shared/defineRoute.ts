import type { Prettify } from "@server/shared/types.ts";
import type { Context, TypedResponse } from "hono";
import type { BlankEnv, Env } from "hono/types";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { JSONParsed } from "hono/utils/types";
import {
	type DescribeRouteOptions,
	describeRoute,
	resolver,
} from "hono-openapi";
import type { z } from "zod";

type ZodOpenApiResponseSpecMap = Partial<
	Record<
		ContentfulStatusCode,
		{
			description: string;
			schema: z.ZodType;
		}
	>
>;

type ZodOpenApiRouteSpec<
	ZodOpenApiResponseMap extends
		ZodOpenApiResponseSpecMap = ZodOpenApiResponseSpecMap,
> = Prettify<
	Omit<DescribeRouteOptions, "responses"> & { responses: ZodOpenApiResponseMap }
>;

type DocumentedResponse<ResponseSpecMap extends ZodOpenApiResponseSpecMap> = {
	[StatusCode in keyof ResponseSpecMap & ContentfulStatusCode]: TypedResponse<
		JSONParsed<z.output<NonNullable<ResponseSpecMap[StatusCode]>["schema"]>>,
		StatusCode,
		"json"
	>;
}[keyof ResponseSpecMap & ContentfulStatusCode];

type EnsureAllDocumentedStatusesReturned<
	ResponseSpecMap extends ZodOpenApiResponseSpecMap,
	Return,
> =
	Exclude<
		keyof ResponseSpecMap & ContentfulStatusCode,
		Awaited<Return> extends TypedResponse<unknown, infer ReturnedStatus, "json">
			? ReturnedStatus
			: never
	> extends infer MissingCodes
		? [MissingCodes] extends [never]
			? unknown
			: {
					error: "Documented status codes the handler never returns";
					missing: MissingCodes;
				}
		: never;

type EnsureNoExtraKeys<Shape, Actual> = (
	Actual extends object
		? Exclude<
				keyof Actual,
				Shape extends unknown
					? Actual extends Shape
						? keyof Shape
						: never
					: never
			>
		: never
) extends infer ExtraKeys
	? [ExtraKeys] extends [never]
		? unknown
		: {
				error: "Response body has keys that are not in the schema";
				extra: ExtraKeys;
			}
	: never;

type RouteHandler<
	ResponseSpecMap extends ZodOpenApiResponseSpecMap,
	AllowedReturnTypes,
	EnvType extends Env = BlankEnv,
> = (param: {
	context: Omit<Context<EnvType>, "json" | "text" | "html">;
	respond: <
		const StatusCode extends keyof ResponseSpecMap & ContentfulStatusCode,
		const Body extends z.output<
			NonNullable<ResponseSpecMap[StatusCode]>["schema"]
		>,
	>(
		status: StatusCode,
		body: Body &
			EnsureNoExtraKeys<
				z.output<NonNullable<ResponseSpecMap[StatusCode]>["schema"]>,
				Body
			>,
	) => TypedResponse<
		JSONParsed<
			Body &
				EnsureNoExtraKeys<
					z.output<NonNullable<ResponseSpecMap[StatusCode]>["schema"]>,
					Body
				>
		>,
		StatusCode,
		"json"
	>;
}) => AllowedReturnTypes;

function defineRoute<
	const ResponseSpecMap extends ZodOpenApiResponseSpecMap,
	AllowedReturnTypes extends
		| DocumentedResponse<ResponseSpecMap>
		| Promise<DocumentedResponse<ResponseSpecMap>>,
	EnvType extends Env = BlankEnv,
>(
	routeSpec: ZodOpenApiRouteSpec<ResponseSpecMap>,
	handler: RouteHandler<ResponseSpecMap, AllowedReturnTypes, EnvType> &
		EnsureAllDocumentedStatusesReturned<ResponseSpecMap, AllowedReturnTypes>,
) {
	const responses: DescribeRouteOptions["responses"] = {};

	for (const [statusCode, responseMapEntry] of Object.entries(
		routeSpec.responses,
	)) {
		responses[statusCode] = {
			description: responseMapEntry.description,
			content: {
				"application/json": { schema: resolver(responseMapEntry.schema) },
			},
		};
	}

	const docs = describeRoute({ ...routeSpec, responses });

	const wrapped = (c: Context<EnvType>): AllowedReturnTypes =>
		handler({
			context: c,
			respond: <const StatusCode extends ContentfulStatusCode, const Body>(
				status: StatusCode,
				body: Body,
			): TypedResponse<JSONParsed<Body>, StatusCode, "json"> =>
				c.json<Body, StatusCode>(body, status),
		});

	return { docs, handler: wrapped };
}

export { defineRoute, type ZodOpenApiRouteSpec };
