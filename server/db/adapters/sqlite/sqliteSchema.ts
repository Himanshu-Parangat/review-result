import {
	type Assessment,
	assessmentConstraints,
} from "@server/schema/schemaAssessment.ts";
import { coreConstraints } from "@server/schema/schemaCore.ts";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const assessmentTable = sqliteTable("assessment", {
	assessmentId: text({ length: coreConstraints.id.exactValue })
		.$type<Assessment["assessmentId"]>()
		.primaryKey(),
	assessmentLabel: text({ length: coreConstraints.label.maxValue })
		.notNull()
		.unique(),
	assessmentSubject: text({
		length: assessmentConstraints.assessmentSubject.maxValue,
	}).notNull(),
	assessmentBody: text({
		length: assessmentConstraints.assessmentBody.maxValue,
	}).notNull(),
	assessmentIsPinned: integer({ mode: "boolean" })
		.default(assessmentConstraints.assessmentIsPinned.defaultBooleanValue)
		.notNull(),
	assessmentIsActive: integer({ mode: "boolean" })
		.default(assessmentConstraints.assessmentIsActive.defaultBooleanValue)
		.notNull(),
	assessmentStartAt: integer({ mode: "timestamp" }).notNull(),
	assessmentEndAt: integer({ mode: "timestamp" }).notNull(),
} as const satisfies Record<keyof Assessment, unknown>);

export { assessmentTable };
