// biome-ignore-all lint/nursery/noNull: null means upon checking "no entry found"
import { mapMssqlError } from "@server/db/adapters/mssql/mssqlError.ts";
import { assessmentTable } from "@server/db/adapters/mssql/mssqlSchema.ts";
import { mssqlDb } from "@server/db/adapters/mssql/mssqlSetup.ts";
import type { SupportedDbOperations } from "@server/db/dbOperations.ts";
import { safeAsync } from "@server/shared/errorHelper.ts";
import { asc, eq } from "drizzle-orm";

const getAssessment: SupportedDbOperations["assessment"]["get"] = safeAsync(
	async (assessmentId) => {
		const [assessment] = await mssqlDb
			.select()
			.from(assessmentTable)
			.where(eq(assessmentTable.assessmentId, assessmentId));

		return assessment ?? null;
	},
	mapMssqlError,
);

const getManyAssessment: SupportedDbOperations["assessment"]["getMany"] =
	safeAsync(
		async ({ limit = 50, offset = 0 }) =>
			await mssqlDb
				.select()
				.from(assessmentTable)
				.orderBy(asc(assessmentTable.assessmentId))
				.offset(offset)
				.fetch(limit),
		mapMssqlError,
	);

const insertAssessment: SupportedDbOperations["assessment"]["insert"] =
	safeAsync(async (assessment) => {
		const [result] = await mssqlDb
			.insert(assessmentTable)
			.output()
			.values(assessment);

		if (!result) {
			throw new Error("assessment insert returned no row");
		}

		return result;
	}, mapMssqlError);

const mssqlController = {
	assessment: {
		get: getAssessment,
		getMany: getManyAssessment,
		insert: insertAssessment,
	},
} as const satisfies SupportedDbOperations;

export { mssqlController };
