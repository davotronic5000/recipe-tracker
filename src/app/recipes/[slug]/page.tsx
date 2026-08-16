import { getRecipeBySlug } from "@/lib/recipes";
import { isAuthenticated } from "@/lib/auth-server";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function RecipePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [recipe, authed] = await Promise.all([getRecipeBySlug(slug), isAuthenticated()]);
  if (!recipe) notFound();

  return (
    <article className="flex flex-col gap-8">
      <div>
        <Link href="/" className="text-sm text-tentacle-light hover:underline">
          ← Back to the tome
        </Link>
      </div>

      {recipe.headerImageUrl && (
        <div className="relative h-64 sm:h-96 w-full overflow-hidden rounded-3xl">
          <Image
            src={recipe.headerImageUrl}
            alt={recipe.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-display text-4xl font-extrabold">{recipe.title}</h1>
          {authed && (
            <Link
              href={`/recipes/${recipe.slug}/edit`}
              className="shrink-0 rounded-full border border-tentacle/50 px-4 py-1.5 text-sm font-semibold text-tentacle-light hover:bg-tentacle/10 transition-colors"
            >
              Edit
            </Link>
          )}
        </div>
        {recipe.description && <p className="text-parchment/75 max-w-2xl">{recipe.description}</p>}

        <div className="flex flex-wrap gap-4 text-sm text-parchment/60">
          {recipe.servings && <span>🍽 {recipe.servings}</span>}
          {recipe.prepTime && <span>⏱ Prep {recipe.prepTime}</span>}
          {recipe.cookTime && <span>🔥 Cook {recipe.cookTime}</span>}
        </div>

        {recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {recipe.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-eldritch/15 px-2.5 py-0.5 text-xs font-semibold text-eldritch-light">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,280px)_1fr] gap-8">
        <section className="parchment-card p-6 h-fit">
          <h2 className="font-display text-xl font-bold mb-4">Ingredients</h2>
          <ul className="flex flex-col gap-2.5">
            {recipe.ingredients.map((ing) => (
              <li key={ing.id} className="flex gap-2 text-sm">
                <span aria-hidden className="text-tentacle">
                  🐙
                </span>
                <span>
                  {ing.amount && <span className="font-semibold">{ing.amount}</span>}{" "}
                  {ing.unit && <span className="font-semibold">{ing.unit}</span>}{" "}
                  <span>{ing.name}</span>
                  {ing.notes && <span className="text-ink/60"> ({ing.notes})</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="font-display text-xl font-bold">Method</h2>
          <ol className="flex flex-col gap-6">
            {recipe.steps.map((step, i) => (
              <li key={step.id} className="parchment-card p-5 flex flex-col sm:flex-row gap-4">
                <div className="flex sm:flex-col items-center gap-2 shrink-0">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-eldritch text-white font-display font-bold">
                    {i + 1}
                  </span>
                </div>
                <div className="flex-1 flex flex-col gap-3">
                  <p>{step.instruction}</p>
                  {step.imageUrl && (
                    <div className="relative h-56 w-full max-w-md overflow-hidden rounded-2xl">
                      <Image src={step.imageUrl} alt={`Step ${i + 1}`} fill className="object-cover" sizes="500px" />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}
