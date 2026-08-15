import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (did you run `vercel env pull .env.local --environment=production`?)");
  process.exit(1);
}

const db = drizzle(neon(process.env.DATABASE_URL));

console.log("Applying migrations from ./drizzle …");
await migrate(db, { migrationsFolder: "./drizzle" });
console.log("Done.");
