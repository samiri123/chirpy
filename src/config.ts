import type { MigrationConfig } from "drizzle-orm/migrator";

process.loadEnvFile();

export type Config = {
  api: APIConfig;
  db: DBConfig;
  jwt: JWTConfig;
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

type JWTConfig = {
  defaultDuration: number;
  refreshDuration: number;
  secret: string;
  issuer: string;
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
  jwt: {
    defaultDuration: 60 * 60, // 1 hour in seconds
    refreshDuration: 1000 * 60 * 60 * 24 * 60,
    secret: envOrThrow("JWT_SECRET"),
    issuer: "chirpy",
  },
};
