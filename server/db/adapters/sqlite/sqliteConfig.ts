import { config } from "@server/config.ts";
import { resolveSqliteDatabasePath } from "@server/db/adapters/sqlite/sqliteConnection.ts";
import { ensureWritableDirectory } from "@server/shared/filesystem.ts";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
	schema: "src/db/adapters/sqlite/sqliteSchema.ts",
	out: ensureWritableDirectory(config.sqliteMigrationPath),
	dialect: "sqlite",
	dbCredentials: { url: resolveSqliteDatabasePath() },
	verbose: true,
});
