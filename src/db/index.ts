import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Falls back to a syntactically-valid placeholder so build-time module
// evaluation (route/page collection) doesn't fail before env vars are wired
// up in Vercel. Any actual query without a real DATABASE_URL will fail loudly.
const sql = neon(process.env.DATABASE_URL ?? "postgres://user:pass@localhost/placeholder");
export const db = drizzle(sql, { schema });
