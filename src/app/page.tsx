import Mascot from "@/components/Mascot";
import RecipeCard from "@/components/RecipeCard";
import { listRecipes } from "@/lib/recipes";
import { isAuthenticated } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [recipes, authed] = await Promise.all([listRecipes(), isAuthenticated()]);

  return (
    <div className="flex flex-col gap-10">
      <div className="text-center flex flex-col items-center gap-3">
        <Mascot className="h-20 w-20" />
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-parchment">
          The Omnomnomicon
        </h1>
        <p className="max-w-xl text-parchment/70">
          {authed
            ? "A forbidden tome of recipes, cheerfully summoned from the void. Browse what has been conjured so far, or dream up something new with Claude."
            : "A forbidden tome of recipes, cheerfully summoned from the void. Browse what has been conjured so far."}
        </p>
      </div>

      {recipes.length === 0 ? (
        <p className="text-center text-parchment/60 py-16">
          {authed
            ? "No recipes yet — the tome is blank. Add one manually, or ask Claude to post one for you."
            : "No recipes yet — the tome is still blank."}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
