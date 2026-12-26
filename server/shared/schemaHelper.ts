import type { Message } from "@server/schema/schemaMessage.ts";
import type z from "zod";

const defineMessage = <const MeassageType extends Message>(
	message: MeassageType,
) => message;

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

function isZodCustomIssue<ReasonType extends string>(param: {
	issue: z.core.$ZodIssue;
	reason: ReasonType;
}) {
	return (
		param.issue.code === "custom" &&
		param.issue.params?.[REASON_KEY] === param.reason
	);
}

export { addZodCustomIssue, defineMessage, isZodCustomIssue };
