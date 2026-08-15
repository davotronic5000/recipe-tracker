import { sql } from "drizzle-orm";
import { pgTable, text, integer, timestamp, uuid } from "drizzle-orm/pg-core";

export const recipes = pgTable("recipes", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  headerImageUrl: text("header_image_url"),
  servings: text("servings"),
  prepTime: text("prep_time"),
  cookTime: text("cook_time"),
  tags: text("tags")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  source: text("source").notNull().default("manual"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const ingredients = pgTable("ingredients", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipeId: uuid("recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  order: integer("order").notNull(),
  amount: text("amount"),
  unit: text("unit"),
  name: text("name").notNull(),
  notes: text("notes"),
});

export const steps = pgTable("steps", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipeId: uuid("recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  order: integer("order").notNull(),
  instruction: text("instruction").notNull(),
  imageUrl: text("image_url"),
});

export type Recipe = typeof recipes.$inferSelect;
export type NewRecipe = typeof recipes.$inferInsert;
export type Ingredient = typeof ingredients.$inferSelect;
export type NewIngredient = typeof ingredients.$inferInsert;
export type Step = typeof steps.$inferSelect;
export type NewStep = typeof steps.$inferInsert;
