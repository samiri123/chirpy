import type { MigrationConfig } from "drizzle-orm/migrator";

process.loadEnvFile();

export type Config = {
  api: APIConfig;
  db: DBConfig;
};

type APIConfig = {
  port: number;
  platform: string;
  fileServerHits: number;
};

type DBConfig = {
  dbURL: string;
  migrationConfig: MigrationConfig;
};

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};

function envOrThrow(key: string) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable ${key} does not exist`);
  }
  return value;
}


export const config: Config = {
  api: {
    port: parseInt(envOrThrow("PORT"), 10),
    platform: envOrThrow("PLATFORM"),
    fileServerHits: 0,
  },
  db: {
    dbURL: envOrThrow("DB_URL"),
    migrationConfig: migrationConfig,
  },
};
