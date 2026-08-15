"use client";

import RecipeForm from "@/components/RecipeForm";
import { createRecipeAction } from "@/app/recipes/actions";

export default function NewRecipePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-3xl font-extrabold">Conjure a new recipe</h1>
      <RecipeForm onSubmit={createRecipeAction} submitLabel="Add to the tome" />
    </div>
  );
}
