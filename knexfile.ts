import { Knex } from "knex";
import "dotenv/config";

// Mergio: the original used MySQL. This snapshot uses SQLite (a single file,
// no database server to install) so the project runs anywhere with `npm ci`.
// Tests use their own file, created fresh by jest.globalSetup.js.
const filename =
  process.env.DB_FILENAME ||
  (process.env.NODE_ENV === "test" ? "./test.sqlite3" : "./dev.sqlite3");

const config: Knex.Config = {
  client: "better-sqlite3",
  connection: { filename },
  useNullAsDefault: true,
  pool: {
    // At least 2 connections: some code reads with `db` while a transaction
    // holds another connection. With only 1 the app would wait forever.
    min: 1,
    max: 2,
    afterCreate: (conn: any, done: (err: Error | null, conn: any) => void) => {
      conn.pragma("journal_mode = WAL"); // readers don't block the writer
      conn.pragma("foreign_keys = ON"); // SQLite needs this for ON DELETE CASCADE
      conn.pragma("busy_timeout = 5000");
      done(null, conn);
    },
  },
  migrations: {
    directory: "./src/migrations",
    tableName: "knex_migrations",
  },
  seeds: {
    directory: "./src/seeds",
  },
};

export default config;
