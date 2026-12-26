import { config } from "@server/config.ts";
import { mssqlConnectionConfig } from "@server/db/adapters/mssql/mssqlConnection.ts";
import { ensureWritableDirectory } from "@server/shared/filesystem.ts";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
	schema: "src/db/adapters/mssql/mssqlSchema.ts",
	out: ensureWritableDirectory(config.mssqlMigrationPath),
	dialect: "mssql",
	dbCredentials: mssqlConnectionConfig,
	verbose: true,
});
