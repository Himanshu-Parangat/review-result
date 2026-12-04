import type { SupportedDbOperations } from "@src/db/dbOperations";
import { safeAsync } from "@src/shared/errorHelper";
import { asc, eq } from "drizzle-orm";
import { mapMssqlError } from "./mssqlError";
import { assessmentTable } from "./mssqlSchema";
import { mssqlDb } from "./mssqlSetup";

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

const getManyAssessment: SupportedDbOperations["assessment"]["getMany"] = safeAsync(
	async ({ limit = 50, offset = 0 }) =>
		await mssqlDb
			.select()
			.from(assessmentTable)
			.orderBy(asc(assessmentTable.assessmentId))
			.offset(offset)
			.fetch(limit),
	mapMssqlError,
);

const insertAssessment: SupportedDbOperations["assessment"]["insert"] = safeAsync(
	async (assessment) => {
		const [result] = await mssqlDb.insert(assessmentTable).output().values(assessment);

		if (!result) {
			throw new Error("assessment insert returned no row");
		}

		return result;
	},
	mapMssqlError,
);

const mssqlController = {
	assessment: {
		get: getAssessment,
		getMany: getManyAssessment,
		insert: insertAssessment,
	},
} as const satisfies SupportedDbOperations;

export { mssqlController };
