import { coreConstraints } from "@server/schema/schemaCore";
import { addZodCustomIssue } from "@server/shared/schemaHelper";
import { parseDuration } from "@server/shared/time";
import type { Brand, ValidConstraints } from "@server/shared/types";
import { type RefinementCtx, z } from "zod";

type AssessmentId = Brand<string, "assessmentId">;

const assessmentConstraints = {
	assessmentSubject: {
		minValue: 4,
		maxValue: 255,
	},
	assessmentBody: {
		minValue: 4,
		maxValue: 455,
	},
	assessmentIsPinned: {
		defaultBooleanValue: false,
	},
	assessmentIsActive: {
		defaultBooleanValue: false,
	},
	assessmentMinimumDuration: {
		exactLiteralValue: "10 minutes",
	},
} as const satisfies Record<string, ValidConstraints>;

const allowedIdCharactersRegex = new RegExp(`^[${coreConstraints.id.allowedCharacter}]+$`, "u");
const allowedLabelCharactersRegex = new RegExp(
	`^[${coreConstraints.label.allowedCharacter}]+$`,
	"u",
);

const assessmentCustomErrorCode = z.enum([
	"assessmentStartBeforeEnd",
	"assessmentStartInFuture",
	"assessmentMinimumDuration",
]);

function assessmentStartBeforeEnd(ctx: RefinementCtx, startAt: Date, endAt: Date) {
	if (startAt instanceof Date && endAt instanceof Date && startAt >= endAt) {
		addZodCustomIssue({
			ctx,
			reason: assessmentCustomErrorCode.enum.assessmentStartBeforeEnd,
			cause: "The assessment must start before it ends.",
			path: [field.assessmentStartAt],
		});
	}
}

function assessmentMustBeInFuture(ctx: RefinementCtx, startAt: Date) {
	if (startAt instanceof Date && startAt < new Date()) {
		addZodCustomIssue({
			ctx,
			reason: assessmentCustomErrorCode.enum.assessmentStartInFuture,
			cause: "The assessment start time must be in the future.",
			path: [field.assessmentStartAt],
		});
	}
}

function assessmentMinimumDuration(ctx: RefinementCtx, startAt: Date, endAt: Date) {
	if (startAt instanceof Date && endAt instanceof Date) {
		const difference = endAt.getTime() - startAt.getTime();
		const minDuration = assessmentConstraints.assessmentMinimumDuration.exactLiteralValue;
		const minDurationMs = parseDuration(minDuration);
		if (difference < minDurationMs) {
			addZodCustomIssue({
				ctx,
				reason: assessmentCustomErrorCode.enum.assessmentMinimumDuration,
				cause: `The assessment must last at least ${minDuration} (${minDurationMs} ms). Got ${difference} ms.`,
				path: [field.assessmentEndAt],
			});
		}
	}
}

const assessmentSchema = z
	.object({
		assessmentId: z
			.string()
			.trim()
			.length(coreConstraints.id.exactValue)
			.regex(allowedIdCharactersRegex)
			.meta({
				description: "Unique assessment identifier",
			}) as unknown as z.ZodType<AssessmentId, string>,

		assessmentLabel: z
			.string()
			.trim()
			.min(coreConstraints.label.minValue)
			.max(coreConstraints.label.maxValue)
			.regex(allowedLabelCharactersRegex),

		assessmentSubject: z
			.string()
			.trim()
			.min(assessmentConstraints.assessmentSubject.minValue)
			.max(assessmentConstraints.assessmentSubject.maxValue),

		assessmentBody: z
			.string()
			.trim()
			.min(assessmentConstraints.assessmentBody.minValue)
			.max(assessmentConstraints.assessmentBody.maxValue),

		assessmentIsPinned: z
			.boolean()
			.default(assessmentConstraints.assessmentIsPinned.defaultBooleanValue),

		assessmentIsActive: z
			.boolean()
			.default(assessmentConstraints.assessmentIsActive.defaultBooleanValue),

		assessmentStartAt: z.date(),
		assessmentEndAt: z.date(),
	})
	.superRefine((data, ctx) => {
		assessmentStartBeforeEnd(ctx, data.assessmentStartAt, data.assessmentEndAt);
		assessmentMinimumDuration(ctx, data.assessmentStartAt, data.assessmentEndAt);
		assessmentMustBeInFuture(ctx, data.assessmentStartAt);
	});

type Assessment = z.infer<typeof assessmentSchema>;

const assessmentFields = assessmentSchema.keyof();

const field = assessmentFields.enum;

const dateTimeSchema = z.iso
	.datetime({
		offset: true,
		abort: true,
		error:
			"Expected an RFC 3339 / ISO 8601 date-time string, e.g. 2017-07-21T17:32:28Z or 2017-07-21T17:32:28+09:00",
	})
	.transform((dateTimeString) => {
		const dateTime = new Date(dateTimeString);
		dateTime.setMilliseconds(0);
		return dateTime;
	});

const assessmentCreateSchema = z
	.object({
		[field.assessmentSubject]: assessmentSchema.shape.assessmentSubject,
		[field.assessmentBody]: assessmentSchema.shape.assessmentBody,
		[field.assessmentStartAt]: dateTimeSchema,
		[field.assessmentEndAt]: dateTimeSchema,
	})
	.superRefine((data, ctx) => {
		assessmentStartBeforeEnd(ctx, data.assessmentStartAt, data.assessmentEndAt);
		assessmentMinimumDuration(ctx, data.assessmentStartAt, data.assessmentEndAt);
		assessmentMustBeInFuture(ctx, data.assessmentStartAt);
	});

export {
	type Assessment,
	assessmentConstraints,
	assessmentCreateSchema,
	assessmentCustomErrorCode,
	assessmentFields,
	assessmentSchema,
};
