import type { OpenAPIHono, RouteConfig, RouteHandler, z } from "@hono/zod-openapi";
import type { Message } from "@src/schema/schemaMessage";
import type { Env } from "hono";

const pairRegister = <TypeRoute extends RouteConfig, TypeEnv extends Env = Env>(
	router: OpenAPIHono<TypeEnv>,
	route: TypeRoute & { getRoutingPath: () => string },
	handler: RouteHandler<TypeRoute, TypeEnv>,
) => {
	router.openAPIRegistry.registerPath(route);
	router.on(route.method, route.getRoutingPath(), handler as never);
	return router;
};

const defineMessage = <const MeassageType extends Message>(message: MeassageType) => message;

const REASON_KEY = "reason";
const CAUSE_KEY = "cause";

function addZodCustomIssue<ReasonType extends string>(param: {
	ctx: z.RefinementCtx;
	reason: ReasonType;
	cause: string;
	path?: z.core.$ZodIssue["path"];
	extra?: Record<string, unknown>;
}) {
	param.ctx.addIssue({
		code: "custom",
		path: param.path,
		params: {
			...param.extra,
			[REASON_KEY]: param.reason,
			[CAUSE_KEY]: param.cause,
		},
	});
}

function checkZodCustomIssue<ReasonType extends string>(param: {
	issue: z.core.$ZodIssue;
	reason: ReasonType;
}) {
	return param.issue.code === "custom" && param.issue.params?.[REASON_KEY] === param.reason;
}

export { addZodCustomIssue, checkZodCustomIssue, defineMessage, pairRegister };
