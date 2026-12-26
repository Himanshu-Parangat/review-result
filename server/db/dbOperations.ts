import { config } from "@server/config.ts";
import type { Assessment } from "@server/schema/schemaAssessment.ts";
import type { Config } from "@server/schema/schemaConfig.ts";
import type { Result } from "@server/shared/errorHelper.ts";
import z from "zod";

const dbError = z.object({
	cause: z.string(),
	dialect: z.enum([
		"sqlite",
		"mssql",
	] as const satisfies readonly Config["dbMode"][]),
	reason: z.enum(["conflict", "retryable", "invalid", "fatal", "unknown"]),
});

type DbError = z.output<typeof dbError>;

interface SupportedDbOperations {
	assessment: {
		get: (
			assessmentId: Assessment["assessmentId"],
		) => Promise<Result<Assessment | null, DbError>>;
		getMany: (options: {
			limit?: number;
			offset?: number;
		}) => Promise<Result<Assessment[], DbError>>;
		insert: (assessment: Assessment) => Promise<Result<Assessment, DbError>>;
	};
}

const dbControllerLoaders = {
	mssql: async () =>
		(await import("@server/db/adapters/mssql/mssqlController.ts"))
			.mssqlController,
	sqlite: async () =>
		(await import("@server/db/adapters/sqlite/sqliteController.ts"))
			.sqliteController,
	memory: async () =>
		(await import("@server/db/adapters/sqlite/sqliteController.ts"))
			.sqliteController,
} as const satisfies Record<
	Config["dbMode"],
	() => Promise<SupportedDbOperations>
>;

const dbOperations: SupportedDbOperations =
	await dbControllerLoaders[config.dbMode]();

export { type DbError, dbOperations, type SupportedDbOperations };
