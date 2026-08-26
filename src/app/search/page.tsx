import RecipeCard from "@/components/RecipeCard";
import { searchRecipes } from "@/lib/recipes";

export const dynamic = "force-dynamic";

const COOK_TIME_OPTIONS = [
  { label: "Any cook time", value: "" },
  { label: "15 min or less", value: "15" },
  { label: "30 min or less", value: "30" },
  { label: "45 min or less", value: "45" },
  { label: "1 hour or less", value: "60" },
  { label: "2 hours or less", value: "120" },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; maxMinutes?: string }>;
}) {
  const { q = "", maxMinutes = "" } = await searchParams;
  const hasFilters = q.trim() !== "" || maxMinutes !== "";

  const parsedMaxMinutes = maxMinutes ? Number(maxMinutes) : undefined;
  const maxCookMinutes = parsedMaxMinutes != null && Number.isFinite(parsedMaxMinutes) ? parsedMaxMinutes : undefined;

  const results = hasFilters ? await searchRecipes({ q, maxCookMinutes }) : [];

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center flex flex-col items-center gap-3">
        <h1 className="font-display text-4xl font-extrabold text-parchment">Search the tome</h1>
        <p className="max-w-xl text-parchment/70">
          Find recipes by title, ingredient, cook time, or any combination of those.
        </p>
      </div>

      <form
        action="/search"
        method="get"
        className="parchment-card p-6 flex flex-col sm:flex-row gap-4 sm:items-end mx-auto w-full max-w-2xl"
      >
        <label className="flex flex-col gap-1.5 flex-1 text-left">
          <span className="text-sm font-semibold text-ink/70">Title or ingredient</span>
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="e.g. chicken, tentacle stew…"
            autoFocus
            className="bg-white/60 border border-ink/15 rounded-md p-2 outline-none focus:border-tentacle"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-left">
          <span className="text-sm font-semibold text-ink/70">Cook time</span>
          <select
            name="maxMinutes"
            defaultValue={maxMinutes}
            className="bg-white/60 border border-ink/15 rounded-md p-2 outline-none focus:border-tentacle"
          >
            {COOK_TIME_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-full bg-tentacle px-6 py-2.5 font-display font-bold text-void-deep hover:bg-tentacle-light transition-colors"
        >
          Search
        </button>
      </form>

      {hasFilters &&
        (results.length === 0 ? (
          <p className="text-center text-parchment/60 py-16">
            No recipes matched — perhaps the void has yet to conjure one.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        ))}
    </div>
  );
}
