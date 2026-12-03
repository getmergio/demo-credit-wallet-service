// Mergio: start every test run from an empty SQLite database with all
// migrations applied, so a failed run never leaves data behind for the next one.
const fs = require("fs");

module.exports = async () => {
  process.env.NODE_ENV = "test";
  // Safe defaults so `npm test` works without a .env file (CI, first run).
  process.env.JWT_SECRET_KEY ??= "test-only-secret";
  process.env.KARMA_CHECK ??= "fake";
  require("ts-node").register({ transpileOnly: true });
  const config = require("./knexfile").default;
  const filename = config.connection.filename;
  for (const suffix of ["", "-wal", "-shm"]) {
    fs.rmSync(filename + suffix, { force: true });
  }
  const db = require("knex")(config);
  await db.migrate.latest();
  await db.destroy();
};
