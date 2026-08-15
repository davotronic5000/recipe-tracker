import { db } from "@/db";
import { recipes } from "@/db/schema";
import { eq } from "drizzle-orm";

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function uniqueSlug(title: string, excludeId?: string): Promise<string> {
  const base = slugify(title) || "recipe";
  let candidate = base;
  let n = 2;

  for (;;) {
    const existing = await db.query.recipes.findFirst({
      where: eq(recipes.slug, candidate),
    });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${base}-${n++}`;
  }
}
