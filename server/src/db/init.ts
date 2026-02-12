import fs from "node:fs";
import path from "node:path";
import { pool } from "./pool";

export async function initDb(): Promise<void> {
  const filePath = path.join(__dirname, "init.sql");
  const sql = fs.readFileSync(filePath, "utf-8");

  await pool.query(sql);
  console.log("DB init OK (tables ensured).");
}
