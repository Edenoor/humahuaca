import { Pool } from "pg";

const {
  POSTGRE_USERNAME,
  POSTGRE_PASSWORD,
  POSTGRE_DB,
  HOST,
} = process.env;

export const pool = new Pool({
  user: POSTGRE_USERNAME,
  password: POSTGRE_PASSWORD,
  database: POSTGRE_DB,
  host: HOST,
  port: 5432,
});

pool.on("error", (err) => {
  console.error("PG Pool error:", err);
});
