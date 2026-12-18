import { config } from "@server/config";
import { resolveSqliteDatabasePath } from "@server/db/adapters/sqlite/sqliteConnection";
import { ensureWritableDirectory } from "@server/shared/filesystem";
import { defineConfig } from "drizzle-kit";

// biome-ignore lint/style/noDefaultExport: Required by Drizzle-kit
export default defineConfig({
	schema: "src/db/adapters/sqlite/sqliteSchema.ts",
	out: ensureWritableDirectory(config.sqliteMigrationPath),
	dialect: "sqlite",
	dbCredentials: { url: resolveSqliteDatabasePath() },
	verbose: true,
});
