import {
	type Assessment,
	assessmentConstraints,
} from "@server/schema/schemaAssessment.ts";
import { coreConstraints } from "@server/schema/schemaCore.ts";
import {
	bit,
	char,
	datetime2,
	mssqlTable,
	nvarchar,
} from "drizzle-orm/mssql-core";

const assessmentTable = mssqlTable("assessment", {
	assessmentId: char({ length: coreConstraints.id.exactValue })
		.$type<Assessment["assessmentId"]>()
		.primaryKey(),
	assessmentLabel: nvarchar({ length: coreConstraints.label.maxValue })
		.notNull()
		.unique(),
	assessmentSubject: nvarchar({
		length: assessmentConstraints.assessmentSubject.maxValue,
	}).notNull(),
	assessmentBody: nvarchar({
		length: assessmentConstraints.assessmentBody.maxValue,
	}).notNull(),
	assessmentIsPinned: bit()
		.default(assessmentConstraints.assessmentIsPinned.defaultBooleanValue)
		.notNull(),
	assessmentIsActive: bit()
		.default(assessmentConstraints.assessmentIsActive.defaultBooleanValue)
		.notNull(),
	assessmentStartAt: datetime2({ mode: "date", precision: 0 }).notNull(),
	assessmentEndAt: datetime2({ mode: "date", precision: 0 }).notNull(),
} as const satisfies Record<keyof Assessment, unknown>);

export { assessmentTable };
