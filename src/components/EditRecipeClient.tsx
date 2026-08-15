"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import RecipeForm, { type RecipeFormInitial } from "./RecipeForm";
import { updateRecipeAction, deleteRecipeAction } from "@/app/recipes/actions";
import type { RecipeInput } from "@/lib/recipes";

export default function EditRecipeClient({ id, initial }: { id: string; initial: RecipeFormInitial }) {
  const router = useRouter();
  const [deleting, startDelete] = useTransition();

  async function handleSubmit(input: RecipeInput) {
    await updateRecipeAction(id, input);
  }

  function handleDelete() {
    if (!confirm("Banish this recipe forever?")) return;
    startDelete(async () => {
      await deleteRecipeAction(id);
      router.push("/");
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-extrabold">Edit recipe</h1>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="text-sm font-semibold text-red-300 hover:text-red-400 disabled:opacity-50"
        >
          {deleting ? "Banishing…" : "Delete recipe"}
        </button>
      </div>
      <RecipeForm initial={initial} onSubmit={handleSubmit} submitLabel="Save changes" />
    </div>
  );
}
