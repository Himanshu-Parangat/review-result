import { config } from "@src/config";
import type { Assessment } from "@src/schema/schemaAssessment";
import type { Config } from "@src/schema/schemaConfig";
import type { Result } from "@src/shared/errorHelper";
import type { SubsetOf } from "@src/shared/types";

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
	mssql: async () => (await import("@src/db/adapters/mssql/mssqlController")).mssqlController,
	sqlite: async () => (await import("@src/db/adapters/sqlite/sqliteController")).sqliteController,
	memory: async () => (await import("@src/db/adapters/sqlite/sqliteController")).sqliteController,
} as const satisfies Record<Config["dbMode"], () => Promise<SupportedDbOperations>>;

const dbOperations: SupportedDbOperations = await dbControllerLoaders[config.dbMode]();

export { type DbError, dbOperations, type SupportedDbOperations };
