import { mapSqliteError } from "@src/db/adapters/sqlite/sqliteError";
import { assessmentTable } from "@src/db/adapters/sqlite/sqliteSchema";
import { sqliteDb } from "@src/db/adapters/sqlite/sqliteSetup";
import type { SupportedDbOperations } from "@src/db/dbOperations";
import { safeAsync } from "@src/shared/errorHelper";
import { asc, eq } from "drizzle-orm";

const getAssessment: SupportedDbOperations["assessment"]["get"] = safeAsync(
	async (assessmentId) => {
		const [assessment] = await sqliteDb
			.select()
			.from(assessmentTable)
			.where(eq(assessmentTable.assessmentId, assessmentId))
			.limit(1);

		return assessment ?? null;
	},
	mapSqliteError,
);

const getManyAssessment: SupportedDbOperations["assessment"]["getMany"] = safeAsync(
	async ({ limit = 50, offset = 0 }) =>
		await sqliteDb
			.select()
			.from(assessmentTable)
			.orderBy(asc(assessmentTable.assessmentId))
			.limit(limit)
			.offset(offset),
	mapSqliteError,
);

const insertAssessment: SupportedDbOperations["assessment"]["insert"] = safeAsync(
	async (assessment) => {
		const [result] = await sqliteDb.insert(assessmentTable).values(assessment).returning();

		if (!result) {
			throw new Error("assessment insert returned no row");
		}

		return result;
	},
	mapSqliteError,
);

const sqliteController = {
	assessment: {
		get: getAssessment,
		getMany: getManyAssessment,
		insert: insertAssessment,
	},
} as const satisfies SupportedDbOperations;

export { sqliteController };
