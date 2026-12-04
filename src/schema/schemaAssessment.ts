import { z } from "@hono/zod-openapi";
import type { Brand, ValidConstraints } from "@src/shared/types";
import { coreConstraints } from "./schemaCore";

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
} as const satisfies Record<string, ValidConstraints>;

const allowedIdCharactersRegex = new RegExp(`^[${coreConstraints.id.allowedCharacter}]+$`, "u");
const allowedLabelCharactersRegex = new RegExp(
	`^[${coreConstraints.label.allowedCharacter}]+$`,
	"u",
);

const assessmentSchema = z.object({
	assessmentId: z
		.string()
		.trim()
		.length(coreConstraints.id.exactValue)
		.regex(allowedIdCharactersRegex)
		.pipe(z.custom<AssessmentId>()),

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
});

type Assessment = z.infer<typeof assessmentSchema>;

export { type Assessment, assessmentConstraints, assessmentSchema };
