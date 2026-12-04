import { z } from "@hono/zod-openapi";

const messageActionSchema = z.discriminatedUnion("kind", [
	z.object({
		label: z.string(),
		kind: z.literal("dismiss"),
	}),
	z.object({
		label: z.string(),
		kind: z.literal("undo"),
		meta: z.object({
			method: z.enum(["POST", "PUT", "PATCH", "DELETE"]),
			href: z.string(),
		}),
	}),
]);

const messageActionsSchema = z.union([
	z.tuple([messageActionSchema]),
	z.tuple([messageActionSchema, messageActionSchema]),
	z.tuple([messageActionSchema, messageActionSchema, messageActionSchema]),
]);

const messageSeveritySchema = z.enum(["success", "error", "warning", "info", "accent"]);

const createMessageSchema = <CodeType extends string = string>() =>
	z.object({
		code: z.string().pipe(z.custom<CodeType>()),
		summary: z.string(),
		description: z.string(),
		severity: messageSeveritySchema,
		action: messageActionsSchema.optional(),
	});

type Message<CodeType extends string = string> = z.infer<
	ReturnType<typeof createMessageSchema<CodeType>>
>;

export { createMessageSchema, type Message };
