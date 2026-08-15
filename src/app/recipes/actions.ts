"use server";

import { createRecipe, deleteRecipe, updateRecipe, type RecipeInput } from "@/lib/recipes";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createRecipeAction(input: RecipeInput) {
  const recipe = await createRecipe(input);
  revalidatePath("/");
  redirect(`/recipes/${recipe!.slug}`);
}

export async function updateRecipeAction(id: string, input: RecipeInput) {
  const recipe = await updateRecipe(id, input);
  revalidatePath("/");
  revalidatePath(`/recipes/${recipe!.slug}`);
  redirect(`/recipes/${recipe!.slug}`);
}

export async function deleteRecipeAction(id: string) {
  await deleteRecipe(id);
  revalidatePath("/");
  redirect("/");
}
