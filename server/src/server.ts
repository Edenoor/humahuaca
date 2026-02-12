import "dotenv/config";
import { app } from "./app";
import { initDb } from "./db/init";
import { seedDb } from "./db/seed";

async function main() {
  await initDb();
  await seedDb(); // <--- agrega esto

  const port = Number(process.env.PORT || 5000);
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error("Fatal boot error:", err);
  process.exit(1);
});
