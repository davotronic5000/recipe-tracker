import { db } from "@/db";
import { ingredients, recipes, steps } from "@/db/schema";
import { uniqueSlug } from "@/lib/slug";
import { parseCookMinutes } from "@/lib/time";
import { and, desc, eq, exists, ilike, or } from "drizzle-orm";

export type IngredientInput = {
  amount?: string;
  unit?: string;
  name: string;
  notes?: string;
};

export type StepInput = {
  instruction: string;
  imageUrl?: string;
};

export type RecipeInput = {
  title: string;
  description?: string;
  servings?: string;
  prepTime?: string;
  cookTime?: string;
  tags?: string[];
  headerImageUrl?: string;
  ingredients: IngredientInput[];
  steps: StepInput[];
  source?: "manual" | "claude";
};

export async function listRecipes() {
  return db.query.recipes.findMany({ orderBy: desc(recipes.updatedAt) });
}

export type RecipeSearchParams = {
  /** Matched against recipe title and ingredient names. */
  q?: string;
  /** Only recipes whose parsed cook time is at or below this are returned. */
  maxCookMinutes?: number;
};

export async function searchRecipes({ q, maxCookMinutes }: RecipeSearchParams) {
  const query = q?.trim();

  const textFilter = query
    ? or(
        ilike(recipes.title, `%${query}%`),
        exists(
          db
            .select()
            .from(ingredients)
            .where(and(eq(ingredients.recipeId, recipes.id), ilike(ingredients.name, `%${query}%`))),
        ),
      )
    : undefined;

  const matches = await db.query.recipes.findMany({
    where: textFilter,
    orderBy: desc(recipes.updatedAt),
  });

  if (maxCookMinutes == null) return matches;

  return matches.filter((recipe) => {
    const minutes = parseCookMinutes(recipe.cookTime);
    return minutes != null && minutes <= maxCookMinutes;
  });
}

export async function getRecipeBySlug(slug: string) {
  const recipe = await db.query.recipes.findFirst({ where: eq(recipes.slug, slug) });
  if (!recipe) return null;
  return getRecipeParts(recipe);
}

export async function getRecipeById(id: string) {
  const recipe = await db.query.recipes.findFirst({ where: eq(recipes.id, id) });
  if (!recipe) return null;
  return getRecipeParts(recipe);
}

async function getRecipeParts(recipe: typeof recipes.$inferSelect) {
  const [ingredientRows, stepRows] = await Promise.all([
    db.query.ingredients.findMany({
      where: eq(ingredients.recipeId, recipe.id),
      orderBy: ingredients.order,
    }),
    db.query.steps.findMany({
      where: eq(steps.recipeId, recipe.id),
      orderBy: steps.order,
    }),
  ]);
  return { ...recipe, ingredients: ingredientRows, steps: stepRows };
}

export async function createRecipe(input: RecipeInput) {
  const slug = await uniqueSlug(input.title);

  const [recipe] = await db
    .insert(recipes)
    .values({
      slug,
      title: input.title,
      description: input.description,
      headerImageUrl: input.headerImageUrl,
      servings: input.servings,
      prepTime: input.prepTime,
      cookTime: input.cookTime,
      tags: input.tags ?? [],
      source: input.source ?? "manual",
    })
    .returning();

  await writeChildren(recipe.id, input.ingredients, input.steps);

  return getRecipeById(recipe.id);
}

export async function updateRecipe(id: string, input: Partial<RecipeInput>) {
  const existing = await db.query.recipes.findFirst({ where: eq(recipes.id, id) });
  if (!existing) throw new Error(`Recipe ${id} not found`);

  const slug = input.title && input.title !== existing.title ? await uniqueSlug(input.title, id) : existing.slug;

  await db
    .update(recipes)
    .set({
      slug,
      title: input.title ?? existing.title,
      description: input.description ?? existing.description,
      headerImageUrl: input.headerImageUrl ?? existing.headerImageUrl,
      servings: input.servings ?? existing.servings,
      prepTime: input.prepTime ?? existing.prepTime,
      cookTime: input.cookTime ?? existing.cookTime,
      tags: input.tags ?? existing.tags,
      updatedAt: new Date(),
    })
    .where(eq(recipes.id, id));

  if (input.ingredients || input.steps) {
    const [existingIngredients, existingSteps] = await Promise.all([
      db.query.ingredients.findMany({ where: eq(ingredients.recipeId, id), orderBy: ingredients.order }),
      db.query.steps.findMany({ where: eq(steps.recipeId, id), orderBy: steps.order }),
    ]);

    const ingredientsToWrite =
      input.ingredients ??
      existingIngredients.map((i) => ({
        amount: i.amount ?? undefined,
        unit: i.unit ?? undefined,
        name: i.name,
        notes: i.notes ?? undefined,
      }));
    const stepsToWrite =
      input.steps ??
      existingSteps.map((s) => ({ instruction: s.instruction, imageUrl: s.imageUrl ?? undefined }));

    await db.delete(ingredients).where(eq(ingredients.recipeId, id));
    await db.delete(steps).where(eq(steps.recipeId, id));
    await writeChildren(id, ingredientsToWrite, stepsToWrite);
  }

  return getRecipeById(id);
}

async function writeChildren(recipeId: string, ingredientInputs: IngredientInput[], stepInputs: StepInput[]) {
  if (ingredientInputs.length > 0) {
    await db.insert(ingredients).values(
      ingredientInputs.map((ing, i) => ({
        recipeId,
        order: i,
        amount: ing.amount,
        unit: ing.unit,
        name: ing.name,
        notes: ing.notes,
      })),
    );
  }
  if (stepInputs.length > 0) {
    await db.insert(steps).values(
      stepInputs.map((step, i) => ({
        recipeId,
        order: i,
        instruction: step.instruction,
        imageUrl: step.imageUrl,
      })),
    );
  }
}

export async function deleteRecipe(id: string) {
  await db.delete(recipes).where(eq(recipes.id, id));
}

export async function setStepImage(recipeId: string, stepOrder: number, imageUrl: string) {
  await db
    .update(steps)
    .set({ imageUrl })
    .where(and(eq(steps.recipeId, recipeId), eq(steps.order, stepOrder)));
  return getRecipeById(recipeId);
}

export async function setHeaderImage(recipeId: string, imageUrl: string) {
  await db.update(recipes).set({ headerImageUrl: imageUrl, updatedAt: new Date() }).where(eq(recipes.id, recipeId));
  return getRecipeById(recipeId);
}
