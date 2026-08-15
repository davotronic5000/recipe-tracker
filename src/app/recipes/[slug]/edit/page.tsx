import { getRecipeBySlug } from "@/lib/recipes";
import { notFound } from "next/navigation";
import EditRecipeClient from "@/components/EditRecipeClient";

export const dynamic = "force-dynamic";

export default async function EditRecipePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = await getRecipeBySlug(slug);
  if (!recipe) notFound();

  return (
    <EditRecipeClient
      id={recipe.id}
      initial={{
        title: recipe.title,
        description: recipe.description ?? "",
        servings: recipe.servings ?? "",
        prepTime: recipe.prepTime ?? "",
        cookTime: recipe.cookTime ?? "",
        tags: recipe.tags.join(", "),
        headerImageUrl: recipe.headerImageUrl ?? undefined,
        ingredients: recipe.ingredients.map((i) => ({
          amount: i.amount ?? "",
          unit: i.unit ?? "",
          name: i.name,
          notes: i.notes ?? "",
        })),
        steps: recipe.steps.map((s) => ({ instruction: s.instruction, imageUrl: s.imageUrl ?? undefined })),
      }}
    />
  );
}
