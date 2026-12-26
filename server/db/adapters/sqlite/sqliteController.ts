// biome-ignore-all lint/nursery/noNull: null means upon checking "no entry found"
import { mapSqliteError } from "@server/db/adapters/sqlite/sqliteError.ts";
import { assessmentTable } from "@server/db/adapters/sqlite/sqliteSchema.ts";
import { sqliteDb } from "@server/db/adapters/sqlite/sqliteSetup.ts";
import type { SupportedDbOperations } from "@server/db/dbOperations.ts";
import { safeAsync } from "@server/shared/errorHelper.ts";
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

const getManyAssessment: SupportedDbOperations["assessment"]["getMany"] =
	safeAsync(
		async ({ limit = 50, offset = 0 }) =>
			await sqliteDb
				.select()
				.from(assessmentTable)
				.orderBy(asc(assessmentTable.assessmentId))
				.limit(limit)
				.offset(offset),
		mapSqliteError,
	);

const insertAssessment: SupportedDbOperations["assessment"]["insert"] =
	safeAsync(async (assessment) => {
		const [result] = await sqliteDb
			.insert(assessmentTable)
			.values(assessment)
			.returning();

		if (!result) {
			throw new Error("assessment insert returned no row");
		}

		return result;
	}, mapSqliteError);

const sqliteController = {
	assessment: {
		get: getAssessment,
		getMany: getManyAssessment,
		insert: insertAssessment,
	},
} as const satisfies SupportedDbOperations;

export { sqliteController };
