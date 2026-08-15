import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

if (!process.env.DATABASE_URL) {
  if (process.env.MIGRATE_SOFT_SKIP) {
    // Used by the `build` script for local builds with no database linked — Vercel itself
    // always has DATABASE_URL injected, so this branch is never taken in a real deploy.
    console.log("DATABASE_URL not set — skipping migrations for this build.");
    process.exit(0);
  }
  console.error("DATABASE_URL is not set (did you run `vercel env pull .env.local --environment=production`?)");
  process.exit(1);
}

const db = drizzle(neon(process.env.DATABASE_URL));

console.log("Applying migrations from ./drizzle …");
await migrate(db, { migrationsFolder: "./drizzle" });
console.log("Done.");
