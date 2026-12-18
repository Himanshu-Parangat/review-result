import { config } from "@server/config";
import type { Assessment } from "@server/schema/schemaAssessment";
import type { Config } from "@server/schema/schemaConfig";
import type { Result } from "@server/shared/errorHelper";
import type { SubsetOf } from "@server/shared/types";

interface DbError {
	reason: "conflict" | "retryable" | "invalid" | "fatal" | "unknown";
	cause: string;
	dialect: SubsetOf<Config["dbMode"], "sqlite" | "mssql">;
}

interface SupportedDbOperations {
	assessment: {
		get: (assessmentId: Assessment["assessmentId"]) => Promise<Result<Assessment | null, DbError>>;
		getMany: (options: {
			limit?: number;
			offset?: number;
		}) => Promise<Result<Assessment[], DbError>>;
		insert: (assessment: Assessment) => Promise<Result<Assessment, DbError>>;
	};
}

const dbControllerLoaders = {
	mssql: async () => (await import("@server/db/adapters/mssql/mssqlController")).mssqlController,
	sqlite: async () =>
		(await import("@server/db/adapters/sqlite/sqliteController")).sqliteController,
	memory: async () =>
		(await import("@server/db/adapters/sqlite/sqliteController")).sqliteController,
} as const satisfies Record<Config["dbMode"], () => Promise<SupportedDbOperations>>;

const dbOperations: SupportedDbOperations = await dbControllerLoaders[config.dbMode]();

export { type DbError, dbOperations, type SupportedDbOperations };
